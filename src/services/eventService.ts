import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

export interface DressCodeColor {
  name: string;
  color: string;
}

export interface StaffMember {
  name: string;
  pin: string;
}

export interface EventDetails {
  id: string;
  title: string;
  subtitle: string;
  host: string;
  guestOfHonor: string;
  date: string;
  time: string;
  location: string;
  locationMap: string;
  churchLocation?: string;
  receptionLocation?: string;
  rsvpPhone?: string;
  mainBodyText?: string;
  dressCode?: string;
  imageUrl: string;
  classicImageUrl?: string;
  adminEmail: string;
  relationship: string;
  dressCodeColors?: DressCodeColor[]; // Support up to 3 colors
  dressCodeColor?: string; // Main accent color
  staffMembers?: StaffMember[]; // Support multiple staff members
  templateId?: 'digital' | 'classic'; // Support different templates
  status?: 'active' | 'expired';
  defaultGuestName?: string;
}

export const eventService = {
  // Get event details
  async getEvent(eventId: string): Promise<EventDetails | null> {
    const docRef = doc(db, 'events', eventId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as EventDetails;
    }
    return null;
  },

  // Subscribe to event updates
  subscribeToEvent(eventId: string, callback: (data: EventDetails | null) => void) {
    const docRef = doc(db, 'events', eventId);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        callback(snap.data() as EventDetails);
      } else {
        callback(null);
      }
    });
  },

  // Save/Update event details (Admin)
  async updateEvent(details: EventDetails) {
    const docRef = doc(db, 'events', details.id);
    await setDoc(docRef, details, { merge: true });
  }
};
