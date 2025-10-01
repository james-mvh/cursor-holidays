import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  Timestamp,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { User, UserRole, UserWithDepartment } from '@/types';
import { getDepartment } from './departments';

const COLLECTION_NAME = 'users';

export async function getUsers(departmentId?: string): Promise<User[]> {
  let q = query(collection(db, COLLECTION_NAME), orderBy('name', 'asc'));
  
  if (departmentId) {
    q = query(
      collection(db, COLLECTION_NAME), 
      where('departmentId', '==', departmentId),
      orderBy('name', 'asc')
    );
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
  })) as User[];
}

export async function getUser(id: string): Promise<User | null> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) return null;
  
  return {
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: docSnap.data().createdAt?.toDate() || new Date(),
  } as User;
}

export async function getUserWithDepartment(id: string): Promise<UserWithDepartment | null> {
  const user = await getUser(id);
  if (!user) return null;
  
  const department = await getDepartment(user.departmentId);
  
  return {
    ...user,
    department: department || undefined,
  };
}

export async function getUsersWithDepartments(departmentId?: string): Promise<UserWithDepartment[]> {
  const users = await getUsers(departmentId);
  
  const usersWithDepartments = await Promise.all(
    users.map(async (user) => {
      const department = await getDepartment(user.departmentId);
      return {
        ...user,
        department: department || undefined,
      };
    })
  );
  
  return usersWithDepartments;
}

export async function createUser(data: {
  name: string;
  email: string;
  role: UserRole;
  departmentId: string;
}): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION_NAME), {
    ...data,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function updateUser(
  id: string,
  data: {
    name?: string;
    email?: string;
    role?: UserRole;
    departmentId?: string;
  }
): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, data);
}

export async function deleteUser(id: string): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await deleteDoc(docRef);
}

export async function getDepartmentManagers(departmentId: string): Promise<User[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('departmentId', '==', departmentId),
    where('role', '==', 'department_manager')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
  })) as User[];
}

