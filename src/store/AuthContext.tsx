import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { UserAccount } from '../types/game';

interface AuthContextType {
  user: UserAccount | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, displayName: string) => Promise<boolean>;
  logout: () => void;
  updatePremiumStatus: (isPremium: boolean, expiryDate?: Date) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AUTH_STORAGE_KEY = 'hagwon_life_auth';
const USERS_STORAGE_KEY = 'hagwon_life_users';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 초기 로드 시 저장된 인증 정보 확인
  useEffect(() => {
    const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    if (savedAuth) {
      try {
        const userData = JSON.parse(savedAuth);
        setUser({
          ...userData,
          createdAt: new Date(userData.createdAt),
          lastLogin: new Date(userData.lastLogin),
          premiumExpiry: userData.premiumExpiry ? new Date(userData.premiumExpiry) : undefined,
        });
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const getStoredUsers = (): Record<string, { password: string; user: UserAccount }> => {
    try {
      const data = localStorage.getItem(USERS_STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  };

  const saveUser = (email: string, password: string, userData: UserAccount) => {
    const users = getStoredUsers();
    users[email] = { password, user: userData };
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  };

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    // 시뮬레이션된 API 딜레이
    await new Promise(resolve => setTimeout(resolve, 500));

    const users = getStoredUsers();
    const storedUser = users[email];

    if (storedUser && storedUser.password === password) {
      const updatedUser: UserAccount = {
        ...storedUser.user,
        lastLogin: new Date(),
        createdAt: new Date(storedUser.user.createdAt),
        premiumExpiry: storedUser.user.premiumExpiry ? new Date(storedUser.user.premiumExpiry) : undefined,
      };

      saveUser(email, password, updatedUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsLoading(false);
      return true;
    }

    setIsLoading(false);
    return false;
  }, []);

  const register = useCallback(async (
    email: string,
    password: string,
    displayName: string
  ): Promise<boolean> => {
    setIsLoading(true);

    // 시뮬레이션된 API 딜레이
    await new Promise(resolve => setTimeout(resolve, 500));

    const users = getStoredUsers();

    if (users[email]) {
      setIsLoading(false);
      return false; // 이미 존재하는 이메일
    }

    const newUser: UserAccount = {
      id: `user_${Date.now()}`,
      email,
      displayName,
      isPremium: false,
      createdAt: new Date(),
      lastLogin: new Date(),
      totalPlayTime: 0,
      achievements: [],
    };

    saveUser(email, password, newUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
    setUser(newUser);
    setIsLoading(false);
    return true;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const updatePremiumStatus = useCallback((isPremium: boolean, expiryDate?: Date) => {
    if (user) {
      const updatedUser: UserAccount = {
        ...user,
        isPremium,
        premiumExpiry: expiryDate,
      };

      // 저장된 사용자 정보 업데이트
      const users = getStoredUsers();
      if (users[user.email]) {
        saveUser(user.email, users[user.email].password, updatedUser);
      }

      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        updatePremiumStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
