import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc,
  query,
  where
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserAllowance } from '@/types';

const COLLECTION_NAME = 'userAllowances';

export async function getUserAllowance(
  userId: string,
  financialYearId: string
): Promise<UserAllowance | null> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('userId', '==', userId),
    where('financialYearId', '==', financialYearId)
  );
  
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) return null;
  
  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as UserAllowance;
}

export async function getUserAllowances(userId: string): Promise<UserAllowance[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('userId', '==', userId)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as UserAllowance[];
}

export async function getAllowancesForYear(financialYearId: string): Promise<UserAllowance[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('financialYearId', '==', financialYearId)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as UserAllowance[];
}

export async function createUserAllowance(data: {
  userId: string;
  financialYearId: string;
  totalAllowance: number;
  remainingDays: number;
}): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION_NAME), data);
  return docRef.id;
}

export async function updateUserAllowance(
  id: string,
  data: {
    totalAllowance?: number;
    remainingDays?: number;
  }
): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, data);
}

export async function initializeUserAllowance(
  userId: string,
  financialYearId: string,
  defaultAllowance: number
): Promise<string> {
  // Check if allowance already exists
  const existing = await getUserAllowance(userId, financialYearId);
  
  if (existing) {
    return existing.id;
  }
  
  // Create new allowance
  return createUserAllowance({
    userId,
    financialYearId,
    totalAllowance: defaultAllowance,
    remainingDays: defaultAllowance,
  });
}

