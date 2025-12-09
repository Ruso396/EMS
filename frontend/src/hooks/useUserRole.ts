import { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type UserRole = 'admin' | 'employee' | null;

export const useUserRole = (): UserRole => {
  const [role, setRole] = useState<UserRole>(null);
  const lastRoleRef = useRef<UserRole>(null);

  useEffect(() => {
    const loadRole = async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) {
          const user = JSON.parse(userJson);
          const newRole = user?.role || null;
          if (newRole) {
            lastRoleRef.current = newRole;
            setRole(newRole);
          } else if (lastRoleRef.current) {
            // Keep last known role if user data is temporarily unavailable
            setRole(lastRoleRef.current);
          } else {
            setRole(null);
          }
        } else {
          // Only clear role if we're sure there's no user
          if (!lastRoleRef.current) {
            setRole(null);
          }
        }
      } catch (error) {
        console.warn('Failed to load user role:', error);
        // Keep last known role on error
        if (lastRoleRef.current) {
          setRole(lastRoleRef.current);
        } else {
          setRole(null);
        }
      }
    };

    // Load immediately
    loadRole();

    // Poll for role changes (useful after login) - reduced frequency
    const interval = setInterval(loadRole, 1000);
    return () => clearInterval(interval);
  }, []);

  return role || lastRoleRef.current;
};

