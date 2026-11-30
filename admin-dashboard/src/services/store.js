/**
 * Live Cloud Firestore Real-Time Store for Califnco Admin Dashboard
 * Uses Firebase Firestore `onSnapshot` listeners across orders, dealer_applications,
 * services, and products so every mobile app event appears automatically.
 */

import {
  collection,
  doc,
  onSnapshot,
  updateDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { COLLECTIONS } from '../config/schema';

export const adminStore = {
  /**
   * Subscribe to real-time Firestore collections.
   * Returns an unsubscribe cleanup function.
   */
  subscribeAll({ onOrders, onDealers, onServices, onProducts, onError }) {
    const unsubs = [];

    try {
      const ordersQuery = query(collection(db, COLLECTIONS.ORDERS), orderBy('createdAt', 'desc'));
      unsubs.push(
        onSnapshot(
          ordersQuery,
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onOrders(list);
          },
          (err) => {
            console.error('Firestore orders listener error:', err);
            onError?.(err);
          }
        )
      );

      const dealersQuery = query(
        collection(db, COLLECTIONS.DEALER_APPLICATIONS),
        orderBy('submittedAt', 'desc')
      );
      unsubs.push(
        onSnapshot(
          dealersQuery,
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onDealers(list);
          },
          (err) => {
            console.error('Firestore dealers listener error:', err);
            onError?.(err);
          }
        )
      );

      const servicesQuery = query(collection(db, COLLECTIONS.SERVICES), orderBy('createdAt', 'desc'));
      unsubs.push(
        onSnapshot(
          servicesQuery,
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onServices(list);
          },
          (err) => {
            console.error('Firestore services listener error:', err);
            onError?.(err);
          }
        )
      );

      const productsQuery = collection(db, COLLECTIONS.PRODUCTS);
      unsubs.push(
        onSnapshot(
          productsQuery,
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            list.sort((a, b) => a.id.localeCompare(b.id));
            onProducts(list);
          },
          (err) => {
            console.error('Firestore products listener error:', err);
            onError?.(err);
          }
        )
      );
    } catch (err) {
      console.error('Failed to attach Firestore listeners:', err);
      onError?.(err);
    }

    return () => {
      unsubs.forEach((fn) => {
        try {
          fn();
        } catch {
          // ignore cleanup errors
        }
      });
    };
  },

  async updateOrderStatus(orderId, newStatus) {
    const orderRef = doc(db, COLLECTIONS.ORDERS, orderId);
    await updateDoc(orderRef, {
      orderStatus: newStatus,
      updatedAt: new Date().toISOString()
    });
  },

  async updateDealerStatus(dealerId, newStatus, userId = null) {
    const appRef = doc(db, COLLECTIONS.DEALER_APPLICATIONS, dealerId);
    await updateDoc(appRef, {
      status: newStatus,
      reviewedAt: new Date().toISOString()
    });

    // Sync approval status to user profile if linked to a registered Firebase user
    if (userId) {
      try {
        const userRef = doc(db, COLLECTIONS.USERS, userId);
        await updateDoc(userRef, {
          dealerStatus: newStatus,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.warn('Could not update linked user doc (may be demo record):', err.message);
      }
    }
  },

  async updateServiceStatus(serviceId, newStatus, technician = null) {
    const srvRef = doc(db, COLLECTIONS.SERVICES, serviceId);
    const patch = {
      status: newStatus,
      updatedAt: new Date().toISOString()
    };
    if (technician !== null && technician !== undefined) {
      patch.assignedTechnician = technician;
    }
    await updateDoc(srvRef, patch);
  },

  async saveProduct(product) {
    const prodRef = doc(db, COLLECTIONS.PRODUCTS, product.id);
    await setDoc(prodRef, {
      ...product,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  },

  async deleteProduct(productId) {
    await deleteDoc(doc(db, COLLECTIONS.PRODUCTS, productId));
  }
};
