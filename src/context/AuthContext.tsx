import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface User {
  id: string;
  nickname: string;
  email: string;
  profileCompleted: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (userData: any) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('stressbot-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Try Supabase auth first, fallback to demo mode
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) throw error;
        
        if (data.user) {
          const user = {
            id: data.user.id,
            nickname: data.user.user_metadata?.nickname || email.split('@')[0],
            email: data.user.email!,
            profileCompleted: true
          };
          
          setUser(user);
          localStorage.setItem('stressbot-user', JSON.stringify(user));
          setIsLoading(false);
          return true;
        }
      } catch (supabaseError) {
        console.log('Supabase auth failed, using demo mode');
      }
      
      // Demo mode fallback - accept any credentials
      await new Promise(resolve => setTimeout(resolve, 1000));
      const user = {
        id: '1',
        nickname: email.split('@')[0],
        email,
        profileCompleted: true
      };
      
      setUser(user);
      localStorage.setItem('stressbot-user', JSON.stringify(user));
      setIsLoading(false);
      return true;
    } catch (error) {
      setIsLoading(false);
      return false;
    }
  };

  const signup = async (userData: any): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Try Supabase auth first, fallback to demo mode
      try {
        const { data, error } = await supabase.auth.signUp({
          email: userData.email,
          password: userData.password,
          options: {
            data: {
              nickname: userData.nickname,
              questionnaire: userData.questionnaire
            }
          }
        });
        
        if (error) throw error;
        
        if (data.user) {
          const user = {
            id: data.user.id,
            nickname: userData.nickname,
            email: userData.email,
            profileCompleted: !!userData.questionnaire
          };
          
          setUser(user);
          localStorage.setItem('stressbot-user', JSON.stringify(user));
          setIsLoading(false);
          return true;
        }
      } catch (supabaseError) {
        console.log('Supabase signup failed, using demo mode');
      }
      
      // Demo mode fallback
      await new Promise(resolve => setTimeout(resolve, 1500));
      const user = {
        id: Date.now().toString(),
        nickname: userData.nickname,
        email: userData.email,
        profileCompleted: !!userData.questionnaire
      };
      
      setUser(user);
      localStorage.setItem('stressbot-user', JSON.stringify(user));
      setIsLoading(false);
      return true;
    } catch (error) {
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    supabase.auth.signOut().catch(console.error);
    setUser(null);
    localStorage.removeItem('stressbot-user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      signup,
      logout
    }}>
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