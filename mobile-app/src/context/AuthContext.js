import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { firestoreService } from '../services/firestoreService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProfile = null;
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      // Real-time listener on user profile (syncs Admin dealer approval immediately)
      unsubProfile = onSnapshot(
        doc(db, 'users', firebaseUser.uid),
        (snap) => {
          if (snap.exists()) {
            setProfile(snap.data());
          } else {
            setProfile({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.email?.split('@')[0] || 'Califnco User',
              phone: '+91 98765 43210',
              role: 'customer',
              address: 'Sector 62, Noida',
              city: 'Noida',
              state: 'Uttar Pradesh',
              pincode: '201301',
              referralCode: 'CALIF2026'
            });
          }
          setLoading(false);
        },
        () => {
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  };

  const registerCustomer = async ({ name, email, password, phone, address, city, state, pincode }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const uid = cred.user.uid;
    const userDoc = {
      uid,
      name,
      email: email.trim(),
      phone,
      role: 'customer',
      address: address || 'Sector 62, Noida',
      city: city || 'Noida',
      state: state || 'Uttar Pradesh',
      pincode: pincode || '201301',
      referralCode: `PURE${uid.slice(0, 5).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', uid), userDoc);
    return cred.user;
  };

  const registerDealer = async ({
    name,
    companyName,
    email,
    password,
    phone,
    gstNumber,
    tradeLicense,
    address,
    city,
    state,
    pincode
  }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const uid = cred.user.uid;
    const userDoc = {
      uid,
      name,
      companyName,
      email: email.trim(),
      phone,
      role: 'dealer',
      dealerStatus: 'pending',
      gstNumber,
      tradeLicense,
      address: address || 'Commercial Complex',
      city: city || 'New Delhi',
      state: state || 'Delhi',
      pincode: pincode || '110001',
      referralCode: `DLR${uid.slice(0, 5).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', uid), userDoc);
    await firestoreService.submitDealerApplication({
      userId: uid,
      companyName,
      ownerName: name,
      email: email.trim(),
      phone,
      gstNumber,
      tradeLicense,
      city: city || 'New Delhi',
      state: state || 'Delhi'
    });
    return cred.user;
  };

  // One-click real Firebase Auth demo sign-in for rapid evaluation
  const loginDemoRole = async (targetRole) => {
    const isDealerRole = targetRole === 'dealer';
    const email = isDealerRole ? 'dealer.demo@califnco.in' : 'customer.demo@califnco.in';
    const password = 'Califnco@2026';

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        if (isDealerRole) {
          const cred = await createUserWithEmailAndPassword(auth, email, password);
          const uid = cred.user.uid;
          await setDoc(doc(db, 'users', uid), {
            uid,
            name: 'Vikas Aggarwal',
            companyName: 'BlueDrop Water Enterprise',
            email,
            phone: '+91 97110 55443',
            role: 'dealer',
            dealerStatus: 'approved',
            gstNumber: '07AAAAA0000A1Z5',
            tradeLicense: 'TRD-DEL-8921',
            address: 'Warehouse 12, Mayapuri Phase 2',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110064',
            referralCode: 'BLUEDROP50',
            createdAt: new Date().toISOString()
          });
          await firestoreService.submitDealerApplication({
            userId: uid,
            companyName: 'BlueDrop Water Enterprise',
            ownerName: 'Vikas Aggarwal',
            email,
            phone: '+91 97110 55443',
            gstNumber: '07AAAAA0000A1Z5',
            tradeLicense: 'TRD-DEL-8921',
            city: 'New Delhi',
            state: 'Delhi'
          });
        } else {
          await registerCustomer({
            name: 'Priya Sharma',
            email,
            password,
            phone: '+91 98765 12345',
            address: 'Flat 402, Lotus Residency, Sector 45',
            city: 'Noida',
            state: 'Uttar Pradesh',
            pincode: '201303'
          });
        }
      } else {
        throw err;
      }
    }
  };

  const updateSavedAddress = async (addressObj) => {
    if (!user) return;
    await setDoc(
      doc(db, 'users', user.uid),
      {
        address: addressObj.street,
        city: addressObj.city,
        state: addressObj.state,
        pincode: addressObj.pincode,
        lat: addressObj.lat,
        lng: addressObj.lng
      },
      { merge: true }
    );
  };

  const logout = async () => {
    await signOut(auth);
  };

  const role = profile?.role || 'customer';
  const dealerStatus = profile?.dealerStatus || 'pending';
  const isDealer = role === 'dealer';
  const isApprovedDealer = isDealer && dealerStatus === 'approved';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        role,
        dealerStatus,
        isDealer,
        isApprovedDealer,
        login,
        registerCustomer,
        registerDealer,
        loginDemoRole,
        updateSavedAddress,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
