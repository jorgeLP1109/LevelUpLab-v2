import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';

const AdminDashboardScreen = ({ navigation }) => {
  
  const adminMenuItems = [
    { title: 'Gestionar Clases', icon: 'fitness-outline', screen: 'ManageClasses' },
    { title: 'Gestionar Membresías', icon: 'card-outline', screen: 'ManagePlans' },
    { title: 'Gestionar Usuarios', icon: 'people-outline', screen: 'ManageUsers' },
    { title: 'Gestionar Entrenadores', icon: 'person-outline', screen: 'ManageCoaches' },
    { title: 'Gestionar Tienda', icon: 'cart-outline', screen: 'ManageShop' },
    { title: 'Enviar Notificaciones', icon: 'notifications-outline', screen: 'SendNotification' },
    { title: 'Gestionar Pedidos', icon: 'receipt-outline', screen: 'ManageOrders' }, // <-- Nuevo
    { title: 'Gestionar Rutas', icon: 'bus-outline', screen: 'ManageRoutes' },
    { title: 'Calendario de Cumpleaños', icon: 'gift-outline', screen: 'Birthdays' },
    
  ];

  const handleLogout = () => {
    Alert.alert(
        "Cerrar Sesión",
        "¿Estás seguro de que quieres salir?",
        [
            { text: "Cancelar", style: "cancel" },
            { text: "Sí, Salir", onPress: () => auth().signOut() }
        ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Panel de Admin</Text>
        <ScrollView>
          {adminMenuItems.map((item, index) => (
            <TouchableOpacity key={index} style={styles.menuItem} onPress={() => navigation.navigate(item.screen)}> 
              <Ionicons name={item.icon} style={styles.menuIcon} />
              <Text style={styles.menuText}>{item.title}</Text>
              <Ionicons name="chevron-forward-outline" style={styles.menuArrow} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      
      {/* --- FOOTER FIJO CON BOTÓN DE LOGOUT --- */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="white" />
          <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 }, // Contenedor para el contenido desplazable
    header: { 
        fontSize: 28, 
        fontWeight: 'bold', 
        color: '#0A2540',
        padding: 20,
    },
    menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 20, marginHorizontal: 15, marginVertical: 8, borderRadius: 10, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
    menuIcon: { fontSize: 24, color: '#0A2540' },
    menuText: { fontSize: 18, color: '#0A2540', marginLeft: 20, flex: 1, fontWeight: '500' },
    menuArrow: { fontSize: 24, color: '#ccc' },
    footer: {
        padding: 15,
        backgroundColor: '#f0f2f5',
        borderTopWidth: 1,
        borderTopColor: '#ddd',
    },
    logoutButton: {
        backgroundColor: '#c0392b',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 10,
    },
    logoutButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    }
});

export default AdminDashboardScreen;