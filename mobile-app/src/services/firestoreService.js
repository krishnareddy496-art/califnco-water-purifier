/**
 * Live Cloud Firestore Service for Califnco React Native App
 * Note: Uses single-field queries + client-side sorting to avoid requiring
 * custom composite Firestore indexes during initial setup.
 */

import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { db } from '../config/firebase';
import fallbackProducts from '../config/products.json';
import {
  triggerLocalPushNotification,
  sendOrderEmailAlert,
  sendSmsAlert
} from './notifications';

export const firestoreService = {
  subscribeProducts(onUpdate) {
    // Immediately provide local catalog so UI renders zero-delay
    onUpdate(fallbackProducts);

    try {
      return onSnapshot(
        collection(db, 'products'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            list.sort((a, b) => a.id.localeCompare(b.id));
            onUpdate(list);
          }
        },
        (err) => console.warn('Firestore products listener:', err.message)
      );
    } catch {
      return () => {};
    }
  },

  subscribeUserOrders(userId, onUpdate) {
    if (!userId) {
      onUpdate([]);
      return () => {};
    }
    const q = query(collection(db, 'orders'), where('customerId', '==', userId));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        onUpdate(list);
      },
      (err) => console.warn('Firestore orders listener:', err.message)
    );
  },

  subscribeUserServices(userId, onUpdate) {
    if (!userId) {
      onUpdate([]);
      return () => {};
    }
    const q = query(collection(db, 'services'), where('customerId', '==', userId));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        onUpdate(list);
      },
      (err) => console.warn('Firestore services listener:', err.message)
    );
  },

  subscribeDealerApplication(userId, onUpdate) {
    if (!userId) return () => {};
    const q = query(collection(db, 'dealer_applications'), where('userId', '==', userId));
    return onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const apps = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          apps.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
          onUpdate(apps[0]);
        }
      },
      (err) => console.warn('Firestore dealer app listener:', err.message)
    );
  },

  async placeOrder(orderPayload) {
    const orderId = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderId,
      ...orderPayload,
      orderStatus: 'placed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await setDoc(doc(db, 'orders', orderId), newOrder);

    // Fire notifications in parallel (non-blocking)
    triggerLocalPushNotification(
      `Order Placed: ${orderId}`,
      `Thank you! Your order of ₹${newOrder.totalAmount.toLocaleString('en-IN')} is synced.`
    );
    const [emailRes, smsRes] = await Promise.all([
      sendOrderEmailAlert({
        toEmail: newOrder.customerEmail,
        customerName: newOrder.customerName,
        orderId,
        totalAmount: newOrder.totalAmount
      }),
      sendSmsAlert({
        phone: newOrder.customerPhone,
        message: `Califnco Pure: Order ${orderId} confirmed for ₹${newOrder.totalAmount}.`
      })
    ]);

    return { order: newOrder, notifications: [emailRes, smsRes] };
  },

  async bookService(servicePayload) {
    const serviceId = `SRV-${Math.floor(500 + Math.random() * 499)}`;
    const ticket = {
      id: serviceId,
      ...servicePayload,
      status: 'open',
      assignedTechnician: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await setDoc(doc(db, 'services', serviceId), ticket);

    triggerLocalPushNotification(
      `Service Ticket Booked: ${serviceId}`,
      `${ticket.serviceType} scheduled for ${ticket.preferredDate}.`
    );

    return ticket;
  },

  async submitDealerApplication(appPayload) {
    const appId = `DLR-${Math.floor(200 + Math.random() * 799)}`;
    const application = {
      id: appId,
      ...appPayload,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      reviewedAt: null
    };

    await setDoc(doc(db, 'dealer_applications', appId), application);
    return application;
  }
};
