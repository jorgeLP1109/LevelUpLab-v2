import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// --- Importaciones de Pantallas Adaptadas ---

// Flujo de Autenticación
import LoginScreenMock from '../screens/mock/LoginScreenMock';
import SignUpScreenMock from '../screens/mock/SignUpScreenMock';

// Flujo Principal (Cliente)
import MainTabNavigatorMock from './MainTabNavigatorMock';
import HomeScreenMock from '../screens/mock/HomeScreenMock';
import MyClassesScreenMock from '../screens/mock/MyClassesScreenMock';
import BookingScreenMock from '../screens/mock/BookingScreenMock';
import CoachesScreenMock from '../screens/mock/CoachesScreenMock';
import ClassDetailScreenMock from '../screens/mock/ClassDetailScreenMock';
import CoachDetailScreenMock from '../screens/mock/CoachDetailScreenMock';
import EditProfileScreenMock from '../screens/mock/EditProfileScreenMock';
import ManageFamilyScreenMock from '../screens/mock/ManageFamilyScreenMock';

// Pantallas actualizadas con DataContext
import ShopScreen from '../screens/ShopScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import MembershipScreen from '../screens/MembershipScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import UserNotificationsScreen from '../screens/UserNotificationsScreen';

// Pantallas mock temporales
import NotificationsScreenMock from '../screens/mock/NotificationsScreenMock';
import RoutesScreenMock from '../screens/mock/RoutesScreenMock';
import ProgressChartsScreenMock from '../screens/mock/ProgressChartsScreenMock';
import AddProgressScreenMock from '../screens/mock/AddProgressScreenMock';
import ProductDetailScreenMock from '../screens/mock/ProductDetailScreenMock';

const Stack = createNativeStackNavigator();

// --- Definición y Exportación de los Navegadores (Stacks) ---

// 1. Stack para usuarios SIN sesión iniciada
export const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreenMock} />
    <Stack.Screen name="SignUp" component={SignUpScreenMock} />
  </Stack.Navigator>
);

// 2. Stack para usuarios CLIENTES (con sesión iniciada)
export const AppStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MainTabs" component={MainTabNavigatorMock} />
    
    {/* Pantallas de clases y reservas */}
    <Stack.Screen name="Booking" component={BookingScreenMock} />
    <Stack.Screen name="ClassDetail" component={ClassDetailScreenMock} />
    
    {/* Pantallas de coaches */}
    <Stack.Screen name="Coaches" component={CoachesScreenMock} />
    <Stack.Screen name="CoachDetail" component={CoachDetailScreenMock} />
    
    {/* Pantallas de tienda - ACTUALIZADAS */}
    <Stack.Screen name="Shop" component={ShopScreen} />
    <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
    <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
    
    {/* Pantallas de membresías - ACTUALIZADAS */}
    <Stack.Screen name="Membership" component={MembershipScreen} />
    
    {/* Pantallas de notificaciones - ACTUALIZADAS */}
    <Stack.Screen name="Notifications" component={UserNotificationsScreen} />
    
    {/* Pantallas de perfil y progreso - ACTUALIZADAS */}
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Progress" component={ProgressScreen} />
    <Stack.Screen name="EditProfile" component={EditProfileScreenMock} />
    <Stack.Screen name="ManageChildren" component={ManageFamilyScreenMock} />
    
    {/* Pantallas adicionales */}
    <Stack.Screen name="Routes" component={RoutesScreenMock} />
  </Stack.Navigator>
);
