import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons'; // Importamos los iconos

// Pasamos 'navigation' como prop para poder usarlo
const HomeScreen = ({ navigation }) => {
  
  const menuItems = [
    { title: 'Horarios', icon: 'calendar', screen: 'MyClasses', tab: true }, // <-- Cambiado
    { title: 'Reservar Clase', icon: 'add-circle', screen: 'Booking', tab: false },
    { title: 'Entrenadores', icon: 'people', screen: 'Coaches', tab: false },
    { title: 'Tienda', icon: 'cart', screen: 'Shop', tab: false },
    { title: 'Mi Membresía', icon: 'card', screen: 'Membership', tab: false },
    { title: 'Notificaciones', icon: 'notifications', screen: 'Notifications', tab: false },
    { title: 'Gestionar Rutas', icon: 'bus-outline', screen: 'Routes', tab: false },
  ];

  const handlePress = (item) => {
    if (item.tab) {
      // Si es una pestaña, navegamos al Tab Navigator y luego a la pantalla específica
      navigation.navigate('MainTabs', { screen: item.screen });
    } else {
      // Si es una pantalla normal, navegamos directamente
      navigation.navigate(item.screen);
    }
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>LevelUp Lab</Text>
      <View style={styles.grid}>
        {menuItems.map((item, index) => (
          <TouchableOpacity key={index} style={styles.button} onPress={() => handlePress(item)}>
            <Ionicons name={item.icon} size={40} color="#FFD700" />
            <Text style={styles.buttonText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0A2540',
    paddingTop: 20,
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 30,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
  button: {
    width: '45%', // Ancho de cada botón para que quepan dos por fila
    height: 120, // Altura fija
    backgroundColor: '#1E3A5F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20, // Espacio entre filas
    padding: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default HomeScreen;