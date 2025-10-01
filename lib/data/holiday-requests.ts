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
import { HolidayRequest, HolidayRequestStatus, DayType, HolidayRequestWithUser } from '@/types';
import { getUserWithDepartment } from './users';

const COLLECTION_NAME = 'holidayRequests';

export async function getHolidayRequests(
  userId?: string,
  financialYearId?: string,
  status?: HolidayRequestStatus
): Promise<HolidayRequest[]> {
  let q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
  
  const constraints = [];
  if (userId) constraints.push(where('userId', '==', userId));
  if (financialYearId) constraints.push(where('financialYearId', '==', financialYearId));
  if (status) constraints.push(where('status', '==', status));
  
  if (constraints.length > 0) {
    q = query(collection(db, COLLECTION_NAME), ...constraints, orderBy('createdAt', 'desc'));
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    startDate: doc.data().startDate?.toDate() || new Date(),
    endDate: doc.data().endDate?.toDate() || new Date(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
    reviewedAt: doc.data().reviewedAt?.toDate(),
  })) as HolidayRequest[];
}

export async function getHolidayRequestsWithUsers(
  userId?: string,
  financialYearId?: string,
  status?: HolidayRequestStatus
): Promise<HolidayRequestWithUser[]> {
  const requests = await getHolidayRequests(userId, financialYearId, status);
  
  const requestsWithUsers = await Promise.all(
    requests.map(async (request) => {
      const user = await getUserWithDepartment(request.userId);
      return {
        ...request,
        user: user || undefined,
      };
    })
  );
  
  return requestsWithUsers;
}

export async function getHolidayRequest(id: string): Promise<HolidayRequest | null> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) return null;
  
  return {
    id: docSnap.id,
    ...docSnap.data(),
    startDate: docSnap.data().startDate?.toDate() || new Date(),
    endDate: docSnap.data().endDate?.toDate() || new Date(),
    createdAt: docSnap.data().createdAt?.toDate() || new Date(),
    reviewedAt: docSnap.data().reviewedAt?.toDate(),
  } as HolidayRequest;
}

export async function createHolidayRequest(data: {
  userId: string;
  financialYearId: string;
  startDate: Date;
  endDate: Date;
  startType: DayType;
  endType: DayType;
  daysRequested: number;
}): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION_NAME), {
    ...data,
    startDate: Timestamp.fromDate(data.startDate),
    endDate: Timestamp.fromDate(data.endDate),
    status: 'pending',
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function updateHolidayRequestStatus(
  id: string,
  status: HolidayRequestStatus,
  reviewedBy: string
): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, {
    status,
    reviewedBy,
    reviewedAt: Timestamp.now(),
  });
}

export async function getApprovedHolidaysForUser(
  userId: string,
  financialYearId: string
): Promise<HolidayRequest[]> {
  return getHolidayRequests(userId, financialYearId, 'approved');
}

export async function getApprovedHolidaysForDepartment(
  departmentId: string,
  financialYearId: string
): Promise<HolidayRequestWithUser[]> {
  // Get all approved requests for the financial year
  const allRequests = await getHolidayRequestsWithUsers(undefined, financialYearId, 'approved');
  
  // Filter by department
  return allRequests.filter(request => request.user?.departmentId === departmentId);
}

export function calculateDaysRequested(
  startDate: Date,
  endDate: Date,
  startType: DayType,
  endType: DayType
): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffMs = endDate.getTime() - startDate.getTime();
  const diffDays = Math.floor(diffMs / msPerDay) + 1; // +1 to include both start and end dates
  
  if (diffDays === 1) {
    // Single day request
    if (startType === 'full') return 1;
    return 0.5; // AM or PM
  }
  
  // Multi-day request
  let totalDays = diffDays;
  
  // Adjust for start day
  if (startType === 'PM') {
    totalDays -= 0.5;
  }
  
  // Adjust for end day
  if (endType === 'AM') {
    totalDays -= 0.5;
  }
  
  return totalDays;
}

