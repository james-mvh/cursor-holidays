import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc,
  Timestamp,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { FinancialYear } from '@/types';

const COLLECTION_NAME = 'financialYears';

export async function getFinancialYears(): Promise<FinancialYear[]> {
  const q = query(collection(db, COLLECTION_NAME), orderBy('startDate', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    name: doc.data().name,
    startDate: doc.data().startDate?.toDate() || new Date(),
    endDate: doc.data().endDate?.toDate() || new Date(),
    enabled: doc.data().enabled || false,
  })) as FinancialYear[];
}

export async function getEnabledFinancialYears(): Promise<FinancialYear[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('enabled', '==', true),
    orderBy('startDate', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    name: doc.data().name,
    startDate: doc.data().startDate?.toDate() || new Date(),
    endDate: doc.data().endDate?.toDate() || new Date(),
    enabled: doc.data().enabled || false,
  })) as FinancialYear[];
}

export async function getFinancialYear(id: string): Promise<FinancialYear | null> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) return null;
  
  return {
    id: docSnap.id,
    name: docSnap.data().name,
    startDate: docSnap.data().startDate?.toDate() || new Date(),
    endDate: docSnap.data().endDate?.toDate() || new Date(),
    enabled: docSnap.data().enabled || false,
  } as FinancialYear;
}

export async function getCurrentFinancialYear(): Promise<FinancialYear | null> {
  const years = await getEnabledFinancialYears();
  
  if (years.length === 0) {
    return null;
  }
  
  const now = new Date();
  
  // Find the year where current date is within the date range
  const activeYear = years.find(year => 
    year.enabled && now >= year.startDate && now <= year.endDate
  );
  
  if (activeYear) {
    return activeYear;
  }
  
  // If no active year, find the first enabled year that hasn't started yet
  const futureYear = years.find(year => year.enabled && now < year.startDate);
  
  if (futureYear) {
    return futureYear;
  }
  
  // Fallback to the first enabled year
  return years[0];
}

export async function createFinancialYear(data: {
  name: string;
  startDate: Date;
  endDate: Date;
  enabled: boolean;
}): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION_NAME), {
    name: data.name,
    startDate: Timestamp.fromDate(data.startDate),
    endDate: Timestamp.fromDate(data.endDate),
    enabled: data.enabled,
  });
  return docRef.id;
}

export async function updateFinancialYear(
  id: string,
  data: {
    name?: string;
    startDate?: Date;
    endDate?: Date;
    enabled?: boolean;
  }
): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const updateData: any = {};
  
  if (data.name !== undefined) updateData.name = data.name;
  if (data.startDate !== undefined) updateData.startDate = Timestamp.fromDate(data.startDate);
  if (data.endDate !== undefined) updateData.endDate = Timestamp.fromDate(data.endDate);
  if (data.enabled !== undefined) updateData.enabled = data.enabled;
  
  await updateDoc(docRef, updateData);
}

