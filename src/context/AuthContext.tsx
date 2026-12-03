import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, ExpertStatus, AuthState } from '../types/auth';
import {
  initAuthStorage,
  getUsers,
  getCurrentSessionUser,
  setCurrentSessionUser,
  loginUser,
  loginAdmin as storageLoginAdmin,
  logoutUser,
  registerFarmer as storageRegisterFarmer,
  registerExpert as storageRegisterExpert,
  updateUserProfile,
  setExpertVerificationStatus,
  setFarmerAccountStatus,
  setUserAccountStatus,
  deleteUserById,
  permanentlyDeleteUserById,
  getArchivedUsers,
  RegisterFarmerData,
  RegisterExpertData
} from '../services/authStorage';
import { authApi, usersApi } from '../services/api';
import { getAuthToken, setAuthToken, removeAuthToken } from '../services/api/apiClient';

interface AuthContextType extends AuthState {
  login: (identifier: string, password: string) => Promise<User>;
  loginAdmin: (username: string, password: string) => Promise<User>;
  registerFarmer: (data: RegisterFarmerData) => Promise<User>;
  registerExpert: (data: RegisterExpertData) => Promise<User>;
  updateProfile: (updates: Partial<User>) => Promise<User>;
  verifyExpert: (expertId: string, status?: ExpertStatus, reason?: string) => Promise<User>;
  updateFarmerStatus: (farmerId: string, status: 'active' | 'inactive') => Promise<User>;
  setUserStatus: (userId: string, status: 'active' | 'inactive') => Promise<User>;
  deleteUser: (userId: string) => Promise<void>;
  permanentlyDeleteUser: (userId: string) => Promise<void>;
  permanentlyDeleteFarmer: (farmerId: string) => Promise<void>;
  logout: () => void;
  getAllUsers: () => User[];
  getArchivedUsers: () => User[];
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize and load session on mount with backend token validation
  useEffect(() => {
    async function initSession() {
      try {
        initAuthStorage();
        const token = getAuthToken();
        if (token) {
          try {
            const meRes = await authApi.getMe();
            if (meRes) {
              const liveUser: User = meRes.user || meRes;
              setCurrentSessionUser(liveUser);
              setUser(liveUser);
              return;
            }
          } catch (tokenErr) {
            console.warn('Backend JWT validation fallback:', tokenErr);
          }
        }
        const sessionUser = getCurrentSessionUser();
        setUser(sessionUser);
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    initSession();
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const token = getAuthToken();
      if (token) {
        const meRes = await authApi.getMe();
        if (meRes) {
          const liveUser: User = meRes.user || meRes;
          setCurrentSessionUser(liveUser);
          setUser(liveUser);
          return;
        }
      }
    } catch { }
    const sessionUser = getCurrentSessionUser();
    setUser(sessionUser);
  }, []);

  const login = async (identifier: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const apiRes = await authApi.login(identifier, password);
      if (apiRes?.user) {
        const loggedInUser: User = apiRes.user;
        setCurrentSessionUser(loggedInUser);
        setUser(loggedInUser);
        return loggedInUser;
      }
      throw new Error('লগইন ব্যর্থ হয়েছে। ব্যবহারকারীর তথ্য পাওয়া যায়নি।');
    } finally {
      setIsLoading(false);
    }
  };

  const loginAdmin = async (username: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const apiRes = await authApi.adminLogin(username, password);
      if (apiRes?.user) {
        const loggedInAdmin: User = apiRes.user;
        setCurrentSessionUser(loggedInAdmin);
        setUser(loggedInAdmin);
        return loggedInAdmin;
      }
      throw new Error('অ্যাডমিন লগইন ব্যর্থ হয়েছে।');
    } finally {
      setIsLoading(false);
    }
  };

  const registerFarmer = async (data: RegisterFarmerData): Promise<User> => {
    setIsLoading(true);
    try {
      const apiRes = await authApi.registerFarmer(data);
      if (apiRes?.user) {
        const newUser: User = apiRes.user;
        setCurrentSessionUser(newUser);
        setUser(newUser);
        return newUser;
      }
      throw new Error('কৃষক নিবন্ধন ব্যর্থ হয়েছে।');
    } finally {
      setIsLoading(false);
    }
  };

  const registerExpert = async (data: RegisterExpertData): Promise<User> => {
    setIsLoading(true);
    try {
      const apiRes = await authApi.registerExpert(data);
      if (apiRes?.user) {
        const newExpert: User = apiRes.user;
        setCurrentSessionUser(newExpert);
        setUser(newExpert);
        return newExpert;
      }
      throw new Error('বিশেষজ্ঞ আবেদন দাখিল ব্যর্থ হয়েছে।');
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<User>): Promise<User> => {
    if (!user) throw new Error('কোনো ব্যবহারকারী লগইন অবস্থায় নেই।');
    try {
      await usersApi.updateProfile(updates);
    } catch (apiErr) {
      console.warn('Backend profile update fallback to local storage:', apiErr);
    }
    const updated = updateUserProfile(user.id, updates);
    setUser(updated);
    return updated;
  };

  const verifyExpert = async (expertId: string, status: ExpertStatus = 'verified', reason?: string): Promise<User> => {
    try {
      await usersApi.setExpertVerification(expertId, status, reason);
    } catch (apiErr) {
      console.warn('Backend expert verification fallback to local storage:', apiErr);
    }
    const updatedExpert = setExpertVerificationStatus(expertId, status, reason);
    // If the currently logged in user happens to be this expert, update state
    if (user && user.id === expertId) {
      setUser(updatedExpert);
    }
    return updatedExpert;
  };

  const updateFarmerStatus = async (farmerId: string, status: 'active' | 'inactive'): Promise<User> => {
    try {
      await usersApi.setUserAccountStatus(farmerId, status);
    } catch (apiErr) {
      console.warn('Backend farmer status update fallback to local storage:', apiErr);
    }
    const updatedFarmer = setFarmerAccountStatus(farmerId, status);
    if (user && user.id === farmerId) {
      setUser(updatedFarmer);
    }
    return updatedFarmer;
  };

  const setUserStatus = async (userId: string, status: 'active' | 'inactive'): Promise<User> => {
    try {
      await usersApi.setUserAccountStatus(userId, status);
    } catch (apiErr) {
      console.warn('Backend user status update fallback to local storage:', apiErr);
    }
    const updatedUser = setUserAccountStatus(userId, status);
    if (user && user.id === userId) {
      setUser(updatedUser);
    }
    return updatedUser;
  };

  const deleteUser = async (userId: string): Promise<void> => {
    try {
      await usersApi.removeUser(userId);
    } catch (apiErr) {
      console.warn('Backend API removeUser fallback:', apiErr);
      deleteUserById(userId);
    }
    if (user && user.id === userId) {
      setUser(null);
    }
  };

  const permanentlyDeleteUser = async (userId: string): Promise<void> => {
    try {
      await usersApi.permanentlyDeleteUser(userId);
    } catch (apiErr) {
      console.warn('Backend API permanentlyDeleteUser fallback:', apiErr);
      permanentlyDeleteUserById(userId);
    }
    if (user && user.id === userId) {
      setUser(null);
    }
  };

  const permanentlyDeleteFarmer = async (farmerId: string): Promise<void> => {
    try {
      await usersApi.permanentlyDeleteFarmer(farmerId);
    } catch (apiErr) {
      console.warn('Backend API permanentlyDeleteFarmer fallback:', apiErr);
      permanentlyDeleteUserById(farmerId);
      throw apiErr;
    }
    permanentlyDeleteUserById(farmerId);
    if (user && user.id === farmerId) {
      setUser(null);
    }
  };

  const logout = () => {
    try {
      authApi.logout().catch(() => { });
    } catch { }
    removeAuthToken();
    logoutUser();
    setUser(null);
  };

  const getAllUsers = (): User[] => {
    return getUsers();
  };

  const getArchivedUsersList = (): User[] => {
    return getArchivedUsers();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginAdmin,
        registerFarmer,
        registerExpert,
        updateProfile,
        verifyExpert,
        updateFarmerStatus,
        setUserStatus,
        deleteUser,
        permanentlyDeleteUser,
        permanentlyDeleteFarmer,
        logout,
        getAllUsers,
        getArchivedUsers: getArchivedUsersList,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

