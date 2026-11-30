/**
 * Cloud Firestore Schema Definitions for Califnco Water Purifier Platform
 * 
 * Collections:
 * 1. `products`
 *    - id: string (UUID / slug)
 *    - name: string
 *    - category: 'purifiers' | 'dispensers' | 'pumps' | 'filters' | 'spares'
 *    - retailPrice: number
 *    - wholesalePrice: number
 *    - minWholesaleQty: number
 *    - inStock: number
 *    - rating: number
 *    - reviewsCount: number
 *    - imageUrl: string
 *    - description: string
 *    - specifications: { [key: string]: string }
 *    - createdAt: timestamp
 * 
 * 2. `users`
 *    - uid: string (Firebase Auth UID)
 *    - email: string
 *    - displayName: string
 *    - phone: string
 *    - role: 'customer' | 'dealer' | 'admin'
 *    - dealerStatus: 'pending' | 'approved' | 'rejected' (only for dealers)
 *    - businessDetails: { gstNumber, companyName, address } (for dealers)
 *    - addresses: Array<{ id, label, street, city, state, pincode, lat, lng }>
 *    - createdAt: timestamp
 * 
 * 3. `orders`
 *    - id: string (e.g. "ORD-2026-1001")
 *    - customerId: string
 *    - customerName: string
 *    - customerEmail: string
 *    - customerPhone: string
 *    - role: 'customer' | 'dealer'
 *    - items: Array<{ productId, name, price, quantity, imageUrl }>
 *    - totalAmount: number
 *    - paymentMethod: 'razorpay' | 'cod' | 'credit_line'
 *    - paymentStatus: 'paid' | 'pending' | 'failed'
 *    - razorpayPaymentId: string | null
 *    - shippingAddress: { street, city, state, pincode, lat, lng }
 *    - orderStatus: 'placed' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
 *    - notes: string
 *    - createdAt: timestamp / ISO string
 *    - updatedAt: timestamp / ISO string
 * 
 * 4. `services`
 *    - id: string (e.g. "SRV-2026-501")
 *    - customerId: string
 *    - customerName: string
 *    - customerPhone: string
 *    - serviceType: 'Installation' | 'Filter Replacement' | 'Repair / Breakdown' | 'Annual Maintenance (AMC)'
 *    - purifierModel: string
 *    - preferredDate: string
 *    - address: string
 *    - issueDescription: string
 *    - status: 'open' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'
 *    - assignedTechnician: string | null
 *    - createdAt: timestamp / ISO string
 * 
 * 5. `dealer_applications`
 *    - id: string
 *    - userId: string
 *    - companyName: string
 *    - ownerName: string
 *    - email: string
 *    - phone: string
 *    - gstNumber: string
 *    - tradeLicense: string
 *    - address: string
 *    - status: 'pending' | 'approved' | 'rejected'
 *    - submittedAt: timestamp / ISO string
 *    - reviewedAt: timestamp | null
 */

export const COLLECTIONS = {
  PRODUCTS: 'products',
  USERS: 'users',
  ORDERS: 'orders',
  SERVICES: 'services',
  DEALER_APPLICATIONS: 'dealer_applications',
  CONFIG: 'platform_config'
};

export const ORDER_STATUSES = [
  'placed',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
];

export const SERVICE_STATUSES = [
  'open',
  'assigned',
  'in_progress',
  'completed',
  'cancelled'
];

export const DEALER_STATUSES = [
  'pending',
  'approved',
  'rejected'
];
