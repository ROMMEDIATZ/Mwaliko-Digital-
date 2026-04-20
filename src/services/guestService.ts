import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  onSnapshot, 
  query, 
  where, 
  Timestamp,
  deleteDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface Guest {
  id: string;
  eventId: string;
  name: string;
  title: string;
  type: string;
  rsvpStatus: 'pending' | 'attending' | 'declining';
  checkedIn: boolean;
  checkedInAt?: any;
  phone?: string;
}

export const guestService = {
  // Add multiple guests from Excel data
  async uploadGuests(eventId: string, guestsData: any[]) {
    try {
      const batchPromises = guestsData.map(async (data) => {
        const guestId = data.id || Math.random().toString(36).substring(7);
        const guestRef = doc(db, 'events', eventId, 'guests', guestId);
        const guest: Guest = {
          id: guestId,
          eventId,
          name: data.Name || data.name || "Unknown",
          title: data.Title || data.title || "Ndugu",
          type: data.Type || data.type || "Single",
          rsvpStatus: 'pending',
          checkedIn: false,
          phone: data.Phone || data.phone || "",
        };
        await setDoc(guestRef, guest);
      });
      await Promise.all(batchPromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `events/${eventId}/guests`);
    }
  },

  // Add single guest
  async addSingleGuest(eventId: string, data: Partial<Guest>) {
    try {
      const guestId = Math.random().toString(36).substring(7);
      const guestRef = doc(db, 'events', eventId, 'guests', guestId);
      const guest: Guest = {
        id: guestId,
        eventId,
        name: data.name || "Unknown",
        title: data.title || "Ndugu",
        type: data.type || "Single",
        rsvpStatus: 'pending',
        checkedIn: false,
        phone: data.phone || "",
      };
      await setDoc(guestRef, guest);
      return guest;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `events/${eventId}/guests`);
      return null;
    }
  },

  // Update RSVP status
  async updateRSVP(eventId: string, guestId: string, status: 'attending' | 'declining') {
    try {
      const guestRef = doc(db, 'events', eventId, 'guests', guestId);
      await updateDoc(guestRef, { rsvpStatus: status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `events/${eventId}/guests/${guestId}`);
    }
  },

  // Mark guest as checked in (Gate Scan)
  async checkInGuest(eventId: string, guestId: string) {
    try {
      const guestRef = doc(db, 'events', eventId, 'guests', guestId);
      await updateDoc(guestRef, { 
        checkedIn: true, 
        checkedInAt: Timestamp.now() 
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `events/${eventId}/guests/${guestId}`);
    }
  },

  // Listen for guest state changes
  subscribeToGuest(eventId: string, guestId: string, callback: (guest: Guest | null) => void) {
    const guestRef = doc(db, 'events', eventId, 'guests', guestId);
    return onSnapshot(guestRef, (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as Guest);
      } else {
        callback(null);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `events/${eventId}/guests/${guestId}`);
    });
  },

  // Get all guests for an event (Admin)
  subscribeToAllGuests(eventId: string, callback: (guests: Guest[]) => void) {
    const guestsRef = collection(db, 'events', eventId, 'guests');
    return onSnapshot(guestsRef, (snapshot) => {
      const guests = snapshot.docs.map(doc => doc.data() as Guest);
      callback(guests);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `events/${eventId}/guests`);
    });
  },

  // Delete a guest
  async deleteGuest(eventId: string, guestId: string) {
    try {
      const guestRef = doc(db, 'events', eventId, 'guests', guestId);
      await deleteDoc(guestRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${eventId}/guests/${guestId}`);
    }
  },

  // Wipe all guest data for an event (Post-event cleanup)
  async wipeEventData(eventId: string) {
    try {
      const guestsRef = collection(db, 'events', eventId, 'guests');
      const snapshot = await getDocs(guestsRef);
      const batchPromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(batchPromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${eventId}/guests`);
    }
  }
};
