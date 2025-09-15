import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Importa las pantallas
import HomeScreenMock from '../screens/mock/HomeScreenMock';
import MyClassesScreenMock from '../screens/mock/MyClassesScreenMock';
// Pantalla de perfil actualizada
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const MainTabNavigatorMock = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // Ocultamos la cabecera de las pestañas
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'MyClasses') {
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
      <Tab.Screen name="Home" component={HomeScreenMock} options={{ title: 'Inicio' }} />
      <Tab.Screen 
        name="MyClasses"
        component={MyClassesScreenMock}
        options={{ title: 'Mis Clases' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
};

export default MainTabNavigatorMock;
