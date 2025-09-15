import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Admin Dashboard and Management Screens
import AdminDashboardScreenMock from '../screens/mock/AdminDashboardScreenMock';
import AdminManageUsersScreenMock from '../screens/mock/AdminManageUsersScreenMock';
import AdminManageClassesScreenMock from '../screens/mock/AdminManageClassesScreenMock';
import AdminManageCoachesScreenMock from '../screens/mock/AdminManageCoachesScreenMock';
import AdminManageShopScreenMock from '../screens/mock/AdminManageShopScreenMock';
import AdminManageOrdersScreenMock from '../screens/mock/AdminManageOrdersScreenMock';
import AdminManagePlansScreenMock from '../screens/mock/AdminManagePlansScreenMock';
import AdminBirthdaysScreenMock from '../screens/mock/AdminBirthdaysScreenMock';
import AdminManageRoutesScreenMock from '../screens/mock/AdminManageRoutesScreenMock';
import AdminSendNotificationScreenMock from '../screens/mock/AdminSendNotificationScreenMock';
import AdminEditClassScreenMock from '../screens/mock/AdminEditClassScreenMock';
import AdminClassDetailScreenMock from '../screens/mock/AdminClassDetailScreenMock';

const Stack = createNativeStackNavigator();

const AdminNavigatorMock = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Main Admin Dashboard */}
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreenMock} />
      
      {/* User Management */}
      <Stack.Screen name="AdminManageUsers" component={AdminManageUsersScreenMock} />
      
      {/* Class Management */}
      <Stack.Screen name="AdminManageClasses" component={AdminManageClassesScreenMock} />
      <Stack.Screen name="AdminEditClass" component={AdminEditClassScreenMock} />
      <Stack.Screen name="AdminClassDetail" component={AdminClassDetailScreenMock} />
      
      {/* Coach Management */}
      <Stack.Screen name="AdminManageCoaches" component={AdminManageCoachesScreenMock} />
      
      {/* Shop Management */}
      <Stack.Screen name="AdminManageShop" component={AdminManageShopScreenMock} />
      
      {/* Order Management */}
      <Stack.Screen name="AdminManageOrders" component={AdminManageOrdersScreenMock} />
      
      {/* Membership Management */}
      <Stack.Screen name="AdminManagePlans" component={AdminManagePlansScreenMock} />
      
      {/* Route Management */}
      <Stack.Screen name="AdminManageRoutes" component={AdminManageRoutesScreenMock} />
      
      {/* Notification Management */}
      <Stack.Screen name="AdminSendNotification" component={AdminSendNotificationScreenMock} />
      
      {/* Birthday Calendar */}
      <Stack.Screen name="AdminBirthdays" component={AdminBirthdaysScreenMock} />
    </Stack.Navigator>
  );
};

// Temporary placeholder component for unimplemented screens
import { View, Text, SafeAreaView, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';

const PlaceholderScreen = ({ title }: { title: string }) => {
  const navigation = useNavigation();
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.content}>
        <Ionicons name="construct-outline" size={80} color="#ccc" />
        <Text style={styles.placeholderTitle}>Próximamente</Text>
        <Text style={styles.placeholderText}>
          Esta funcionalidad será implementada próximamente.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#0A2540',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  placeholderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0A2540',
    marginTop: 20,
    marginBottom: 10,
  },
  placeholderText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default AdminNavigatorMock;
