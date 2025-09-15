import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { firestoreOperation } from '../firebase-firestore-config';
import { getServerTimestamp, isFirebaseReady } from '../utils/firebase-utils';

// Define la estructura de los datos que nuestro contexto compartirá
interface AuthContextData {
  user: FirebaseAuthTypes.User | null;
  userRole: string | null;
  loading: boolean;
}

// Define los props que aceptará el Provider (básicamente, los componentes hijos)
interface AuthProviderProps {
  children: ReactNode;
}

// Creamos el contexto con un valor inicial vacío
const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// Creamos el componente "Proveedor" que envolverá nuestra aplicación
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // El listener de autenticación ahora vive aquí, en un solo lugar.
  useEffect(() => {
    console.log('AuthContext: Iniciando configuración de Firebase...');
    
    // Verificar si Firebase está configurado correctamente
    try {
      console.log('AuthContext: Verificando configuración de Firebase Auth...');
      const authInstance = auth();
      console.log('AuthContext: Firebase Auth configurado correctamente');
      
      console.log('AuthContext: Verificando configuración de Firestore...');
      const firestoreInstance = firestore();
      console.log('AuthContext: Firestore configurado correctamente');
      
    } catch (error) {
      console.error('AuthContext: Error configurando Firebase:', error);
      setLoading(false);
      return;
    }
    
    const subscriber = auth().onAuthStateChanged(async (userState) => {
      console.log('AuthContext: Estado de autenticación cambió:', userState ? 'Usuario autenticado' : 'Usuario no autenticado');
      setUser(userState);
      
      if (userState) {
        console.log('AuthContext: Usuario autenticado, UID:', userState.uid);
        try {
          console.log('AuthContext: Intentando obtener datos del usuario de Firestore...');
          const userDoc = await firestoreOperation('getDoc', 'users', userState.uid);
          console.log('AuthContext: Documento de usuario obtenido exitosamente');
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const role = userData?.role || 'customer';
            console.log('AuthContext: Rol de usuario encontrado:', role);
            setUserRole(role);
          } else {
            console.log('AuthContext: Documento de usuario no existe, creando uno nuevo...');
            // Si el documento no existe, creamos uno básico
            const basicUserData = {
              fullName: userState.displayName || userState.email?.split('@')[0] || 'Usuario',
              email: userState.email,
              createdAt: new Date(),
              role: 'customer',
              height: null,
              photoPath: null,
              membership: {
                status: 'pending',
                planName: null,
                endDate: null
              }
            };
            
            await firestoreOperation('setDoc', 'users', userState.uid, basicUserData);
            console.log('AuthContext: Documento de usuario creado exitosamente');
            
            // Inicializar subcolecciones
            try {
              console.log('AuthContext: Inicializando subcolecciones...');
              await firestoreOperation('setDoc', `users/${userState.uid}/children`, '_placeholder', {
                _isPlaceholder: true,
                createdAt: new Date()
              });
              
              await firestoreOperation('setDoc', `users/${userState.uid}/bookings`, '_placeholder', {
                _isPlaceholder: true,
                createdAt: new Date()
              });
              
              console.log('AuthContext: Subcolecciones inicializadas correctamente');
            } catch (subError) {
              console.warn('AuthContext: Error inicializando subcolecciones:', subError);
            }
            
            setUserRole('customer');
          }
        } catch (error) {
          console.error("AuthContext: Error detallado al conectar con Firestore:", error);
          console.error("AuthContext: Tipo de error:", error.code || 'unknown');
          console.error("AuthContext: Mensaje de error:", error.message || 'No message');
          setUserRole('customer'); // Asumimos rol de cliente en caso de error
        }
      } else {
        console.log('AuthContext: No hay usuario autenticado');
        setUserRole(null); // No hay usuario, no hay rol
      }
      
      // Solo dejamos de cargar la primera vez para evitar parpadeos
      if (loading) {
        console.log('AuthContext: Terminando carga inicial');
        setLoading(false);
      }
    });
    
    // Nos desuscribimos al desmontar el componente para evitar fugas de memoria
    return subscriber;
  }, []);

  // El proveedor comparte los valores de user, userRole y loading a todos sus hijos
  return (
    <AuthContext.Provider value={{ user, userRole, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para consumir fácilmente el contexto en cualquier componente
export function useAuth() {
  const context = useContext(AuthContext);
  return context;
}