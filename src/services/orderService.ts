import { db } from '../lib/firebase';
import { collection, doc, setDoc, getDocs, onSnapshot, query, orderBy, Timestamp, updateDoc } from 'firebase/firestore';

export interface Order {
  id: string;
  clientName: string;
  clientPhone: string;
  eventTitle: string;
  status: 'new' | 'working' | 'pending_payment' | 'completed' | 'cancelled';
  createdAt: string;
  details: string;
}

export const orderService = {
  // Create a new lead/order
  async createOrder(orderData: Omit<Order, 'id' | 'status' | 'createdAt'>) {
    const ordersRef = collection(db, 'orders');
    const newOrderRef = doc(ordersRef);
    const order: Order = {
      ...orderData,
      id: newOrderRef.id,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    await setDoc(newOrderRef, order);
    return order;
  },

  // Subscribe to all orders (Admin Only)
  subscribeToOrders(callback: (orders: Order[]) => void) {
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => doc.data() as Order);
      callback(orders);
    });
  },

  // Update order status
  async updateOrderStatus(orderId: string, status: Order['status']) {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, { status });
  }
};
