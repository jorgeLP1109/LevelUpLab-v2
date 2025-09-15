import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// --- Importaciones de Pantallas ---

// Flujo de Autenticación
import WelcomeScreen from '../screens/WelcomeScreen';
import SignUpScreen from '../screens/SignUpScreen';
import LoginScreen from '../screens/LoginScreen';

// Flujo Principal (Cliente)
import MainTabNavigator from './MainTabNavigator'; // La ruta es './' porque está en la misma carpeta
import BookingScreen from '../screens/BookingScreen';
import ClassDetailScreen from '../screens/ClassDetailScreen';
import CoachesScreen from '../screens/CoachesScreen';
import CoachDetailScreen from '../screens/CoachDetailScreen';
import ShopScreen from '../screens/ShopScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import MembershipScreen from '../screens/MembershipScreen';
import ManageChildrenScreen from '../screens/ManageChildrenScreen';
import ChildDetailScreen from '../screens/ChildDetailScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ViewPlansScreen from '../screens/ViewPlansScreen';
import RoutesScreen from '../screens/RoutesScreen';
import DiagnosticScreen from '../screens/DiagnosticScreen';

// Flujo de Administración
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import ManageClassesScreen from '../screens/admin/ManageClassesScreen';
import EditClassScreen from '../screens/admin/EditClassScreen';
import ManageUsersScreen from '../screens/admin/ManageUsersScreen';
import AdminUserDetailScreen from '../screens/admin/AdminUserDetailScreen';
import AdminEditUserProfileScreen from '../screens/admin/AdminEditUserProfileScreen';
import ManageCoachesScreen from '../screens/admin/ManageCoachesScreen';
import EditCoachScreen from '../screens/admin/EditCoachScreen';
import SendNotificationScreen from '../screens/admin/SendNotificationScreen';
import ManageShopScreen from '../screens/admin/ManageShopScreen';
import EditProductScreen from '../screens/admin/EditProductScreen';
import ManageOrdersScreen from '../screens/admin/ManageOrdersScreen';
import ClassAttendeesScreen from '../screens/admin/ClassAttendeesScreen';
import BirthdaysScreen from '../screens/admin/BirthdaysScreen';
import ManagePlansScreen from '../screens/admin/ManagePlansScreen';
import EditPlanScreen from '../screens/admin/EditPlanScreen';
import ManageRoutesScreen from '../screens/admin/ManageRoutesScreen';


const Stack = createNativeStackNavigator();

// --- Definición y Exportación de los Navegadores (Stacks) ---

// 1. Stack para usuarios SIN sesión iniciada
export const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="SignUp" component={SignUpScreen} />
  </Stack.Navigator>
);

// 2. Stack para usuarios CLIENTES (con sesión iniciada)
export const AppStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MainTabs" component={MainTabNavigator} />
    <Stack.Screen name="Booking" component={BookingScreen} />
    <Stack.Screen name="ClassDetail" component={ClassDetailScreen} />
    <Stack.Screen name="Coaches" component={CoachesScreen} />
    <Stack.Screen name="CoachDetail" component={CoachDetailScreen} />
    <Stack.Screen name="Shop" component={ShopScreen} />
    <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
    <Stack.Screen name="Membership" component={MembershipScreen} />
    <Stack.Screen name="ManageChildren" component={ManageChildrenScreen} />
    <Stack.Screen name="ChildDetail" component={ChildDetailScreen} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="Progress" component={ProgressScreen} />
    <Stack.Screen name="ViewPlans" component={ViewPlansScreen} />
    <Stack.Screen name="Routes" component={RoutesScreen} />
    <Stack.Screen name="Diagnostic" component={DiagnosticScreen} />
  </Stack.Navigator>
);

// 3. Stack para usuarios ADMIN o COACH (con sesión iniciada)
export const AdminStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    {/* Aquí irán las pantallas de gestión */}
    <Stack.Screen name="ManageClasses" component={ManageClassesScreen} />
    <Stack.Screen name="EditClass" component={EditClassScreen} />
    <Stack.Screen name="ManageUsers" component={ManageUsersScreen} />
    <Stack.Screen name="AdminUserDetail" component={AdminUserDetailScreen} />
    <Stack.Screen name="AdminEditUserProfile" component={AdminEditUserProfileScreen} />
    <Stack.Screen name="ManageCoaches" component={ManageCoachesScreen} />
    <Stack.Screen name="EditCoach" component={EditCoachScreen} />
    <Stack.Screen name="SendNotification" component={SendNotificationScreen} />
    <Stack.Screen name="ManageShop" component={ManageShopScreen} />
    <Stack.Screen name="EditProduct" component={EditProductScreen} />
    <Stack.Screen name="ManageOrders" component={ManageOrdersScreen} />
    <Stack.Screen name="ClassAttendees" component={ClassAttendeesScreen} />
    <Stack.Screen name="Birthdays" component={BirthdaysScreen} />
    <Stack.Screen name="ManagePlans" component={ManagePlansScreen} />
    <Stack.Screen name="EditPlan" component={EditPlanScreen} />
    <Stack.Screen name="ManageRoutes" component={ManageRoutesScreen} />
    <Stack.Screen name="Diagnostic" component={DiagnosticScreen} />
    
    
  </Stack.Navigator>
);