'use client';

import { useState, useEffect } from 'react';
import { User, UserWithDepartment } from '@/types';
import * as usersData from '@/lib/data/users';

export function useUsers(departmentId?: string) {
  const [data, setData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const users = await usersData.getUsers(departmentId);
      setData(users);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [departmentId]);

  return { data, isLoading, error, refetch };
}

export function useUsersWithDepartments(departmentId?: string) {
  const [data, setData] = useState<UserWithDepartment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    try {
      setIsLoading(true);
      const users = await usersData.getUsersWithDepartments(departmentId);
      setData(users);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [departmentId]);

  return { data, isLoading, error, refetch };
}

export function useUser(id: string | undefined) {
  const [data, setData] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    if (!id) {
      setData(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const user = await usersData.getUser(id);
      setData(user);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [id]);

  return { data, isLoading, error, refetch };
}

export function useUserWithDepartment(id: string | undefined) {
  const [data, setData] = useState<UserWithDepartment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = async () => {
    if (!id) {
      setData(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const user = await usersData.getUserWithDepartment(id);
      setData(user);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [id]);

  return { data, isLoading, error, refetch };
}

