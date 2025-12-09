// src/context/UserContext.tsx
import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type User = {
  id?: string;
  name?: string;
  email?: string;
  // add any other fields you need
} | null;

type UserContextValue = {
  user: User;
  updateUser: (updatedUserData: User) => Promise<void>;
  clearUser: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

type UserProviderProps = {
  children: ReactNode;
};

const STORAGE_KEY = "@user";

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User>(null);

  // Load user from AsyncStorage on initial load
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {
        console.warn("Failed to load user from storage", e);
      }
    };
    loadUser();
  }, []);

  const updateUser = async (updatedUserData: User) => {
    try {
      setUser(updatedUserData);
      if (updatedUserData) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUserData));
      } else {
        await AsyncStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.warn("Failed to update user in storage", e);
    }
  };

  const clearUser = async () => {
    try {
      setUser(null);
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn("Failed to clear user from storage", e);
    }
  };

  return (
    <UserContext.Provider value={{ user, updateUser, clearUser }}>
      {children}
    </UserContext.Provider>
  );
};

// Custom hook to use the UserContext
export const useUser = (): UserContextValue => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
