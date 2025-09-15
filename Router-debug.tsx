import React from 'react';
import { useAuth } from './context/AuthContext';
import { AuthStack, AppStack, AdminStack } from './navigation/RootNavigator';
import { ActivityIndicator, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import FirebaseTestScreen from './screens/FirebaseTestScreen';

const Router = () => {
  // 1. Lee el estado global desde el contexto
  const { user, userRole, loading } = useAuth();

  // MODO DEBUG: Siempre mostrar la pantalla de prueba primero
  // Comenta esta línea cuando las pruebas estén listas
  return <FirebaseTestScreen />;

  // 2. Muestra un indicador de carga mientras el listener de Firebase se inicializa
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A2540' }}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={{ color: 'white', marginTop: 10 }}>Conectando con Firebase...</Text>
      </View>
    );
  }

  // 3. Renderiza el Stack correspondiente basado en el estado del contexto
  if (user) {
    if (userRole === 'admin' || userRole === 'coach') {
      return <AdminStack />;
    }
    return <AppStack />;
  }
  
  return <AuthStack />;
};

export default Router;
