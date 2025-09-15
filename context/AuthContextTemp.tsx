import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { mockAuthService } from '../services/mockData';

// Define la estructura de los datos que nuestro contexto compartirá
interface AuthContextData {
  user: any | null;
  currentUser: any | null;
  userRole: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
}

// Define los props que aceptará el Provider (básicamente, los componentes hijos)
interface AuthProviderProps {
  children: ReactNode;
}

// Creamos el contexto con un valor inicial vacío
const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// Creamos el componente "Proveedor" que envolverá nuestra aplicación
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Simulamos el listener de autenticación
  useEffect(() => {
    const unsubscribe = mockAuthService.onAuthStateChanged((userState) => {
      if (userState) {
        // Agregar nombre al usuario
        const enhancedUser = {
          ...userState,
          name: userState.displayName || userState.email?.split('@')[0] || 'Usuario'
        };
        setUser(enhancedUser);
        setUserRole(userState.role || 'customer'); // Usar el rol del usuario
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await mockAuthService.signInWithEmailAndPassword(email, password);
      // El listener se encargará de actualizar el estado
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const register = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await mockAuthService.createUserWithEmailAndPassword(email, password);
      // El listener se encargará de actualizar el estado
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await mockAuthService.signOut();
      // El listener se encargará de actualizar el estado
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, currentUser: user, userRole, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para consumir fácilmente el contexto en cualquier componente
export function useAuth() {
  const context = useContext(AuthContext);
  return context;
}
