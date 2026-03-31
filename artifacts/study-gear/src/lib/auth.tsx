import { createContext, useContext, ReactNode, useEffect, useRef } from "react";
import { useGetMe } from "@workspace/api-client-react";
import type { User } from "@workspace/api-client-react/src/generated/api.schemas";
import { useLocation } from "wouter";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  refetchUser: () => void;
  logoutClient: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  refetchUser: () => {},
  logoutClient: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: user, isLoading, refetch } = useGetMe({ 
    query: { 
      retry: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    } 
  });
  
  const [, setLocation] = useLocation();

  const logoutClient = () => {
    refetch(); // This will re-trigger useGetMe which should fail if logged out
    setLocation("/");
  };

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading, refetchUser: refetch, logoutClient }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);