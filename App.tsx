import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import Router from './Router';
import { AuthProvider } from './context/AuthContext'; // 1. Importa el proveedor
import configureFirebase from './firebase-config';
import { isFirebaseReady } from './utils/firebase-utils';
import { applyAuthenticationFix } from './firebase-auth-fix';

// Este es el único archivo que necesita exportar los Stacks ahora.
// Por favor, asegúrate de que todas las importaciones de pantallas están aquí.
export * from './navigation/RootNavigator'; 

export default function App() {
  const [firebaseInitialized, setFirebaseInitialized] = useState(false);
  const [initializationError, setInitializationError] = useState(null);

  // Configurar Firebase al iniciar la app
  useEffect(() => {
    const initializeFirebase = async () => {
      try {
        console.log('App: Iniciando configuración de Firebase...');
        await configureFirebase();
        
        // Verificar que Firebase esté listo
        if (isFirebaseReady()) {
          console.log('App: Firebase inicializado correctamente');
          
          // 🔧 APLICAR FIX DE AUTENTICACIÓN AUTOMÁTICAMENTE
          console.log('🔧 Aplicando fix de autenticación de Firebase...');
          try {
            const authResult = await applyAuthenticationFix();
            if (authResult.success) {
              console.log('✅ Fix de autenticación aplicado exitosamente');
            } else {
              console.log('⚠️ Fix de autenticación falló, pero continuando:', authResult.error);
            }
          } catch (authError) {
            console.log('⚠️ Error en fix de autenticación, pero continuando:', authError.message);
          }
          
          setFirebaseInitialized(true);
        } else {
          throw new Error('Firebase no se inicializó correctamente');
        }
      } catch (error) {
        console.error('App: Error inicializando Firebase:', error);
        setInitializationError(error.message);
        // Aún así, permitir que la app continúe
        setFirebaseInitialized(true);
      }
    };

    initializeFirebase();
  }, []);

  // Mostrar pantalla de carga mientras Firebase se inicializa
  if (!firebaseInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>Iniciando aplicación...</Text>
        {initializationError && (
          <Text style={styles.errorText}>Error: {initializationError}</Text>
        )}
      </View>
    );
  }

  return (
    // 2. Envuelve toda la aplicación con el AuthProvider
    <AuthProvider>
      <NavigationContainer>
        <Router />
      </NavigationContainer>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A2540',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 20,
  },
  errorText: {
    color: '#FFD700',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
});
