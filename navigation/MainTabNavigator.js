import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

// 1. Importa las pantallas correctas
import HomeScreen from '../screens/HomeScreen';
import MyClassesScreen from '../screens/MyClassesScreen'; // <-- CAMBIO: Se importa la nueva pantalla
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // Ocultamos la cabecera de las pestañas
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'MyClasses') { // <-- CAMBIO: Se comprueba la nueva ruta 'MyClasses'
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FFD700', // Color del icono activo (dorado)
        tabBarInactiveTintColor: 'gray', // Color del icono inactivo
        tabBarStyle: { backgroundColor: '#0A2540' }, // Color de fondo de la barra
      })}
    >
      {/* 2. Se actualizan las pestañas que se van a renderizar */}
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Inicio' }} />
      <Tab.Screen 
        name="MyClasses" // <-- CAMBIO: Nombre de la ruta
        component={MyClassesScreen} // <-- CAMBIO: Componente a renderizar
        options={{ title: 'Mis Clases' }} // <-- CAMBIO: Título de la pestaña
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;