"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getCurrentUser,
  loginUser,
  removeToken,
  saveToken,
} from "../lib/api";

import type { LoginRequest, User } from "../lib/types";
import {
  translations,
  type Language,
  type TranslationKey,
} from "../lib/i18n";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("ration_mitra_language");

    if (savedLanguage === "en" || savedLanguage === "mr") {
      setLanguageState(savedLanguage);
    }

    async function initialiseAuth() {
      try {
        const token = localStorage.getItem("ration_mitra_access_token");

        if (token) {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
        }
      } catch {
        removeToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    initialiseAuth();
  }, []);

  function setLanguage(nextLanguage: Language) {
    setLanguageState(nextLanguage);
    localStorage.setItem("ration_mitra_language", nextLanguage);
  }

  function t(key: TranslationKey) {
    return translations[language][key];
  }

  async function login(credentials: LoginRequest) {
    const response = await loginUser(credentials);
    saveToken(response.access_token);

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      removeToken();
      throw error;
    }
  }

  function logout() {
    removeToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        language,
        setLanguage,
        t,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}