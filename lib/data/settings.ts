import { 
  collection, 
  doc, 
  getDocs, 
  updateDoc,
  setDoc,
  query,
  limit
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Settings } from '@/types';

const COLLECTION_NAME = 'settings';
const SETTINGS_DOC_ID = 'global';

export async function getSettings(): Promise<Settings> {
  const q = query(collection(db, COLLECTION_NAME), limit(1));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    // Create default settings
    const defaultSettings: Settings = {
      id: SETTINGS_DOC_ID,
      defaultAnnualAllowance: 25,
    };
    await setDoc(doc(db, COLLECTION_NAME, SETTINGS_DOC_ID), defaultSettings);
    return defaultSettings;
  }
  
  const docData = snapshot.docs[0];
  return {
    id: docData.id,
    ...docData.data(),
  } as Settings;
}

export async function updateSettings(data: {
  defaultAnnualAllowance?: number;
  currentUserId?: string;
}): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, SETTINGS_DOC_ID);
  await updateDoc(docRef, data);
}

export async function setCurrentUser(userId: string | undefined): Promise<void> {
  await updateSettings({ currentUserId: userId });
}

