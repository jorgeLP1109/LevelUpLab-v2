import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Ionicons from 'react-native-vector-icons/Ionicons';

const NotificationsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const subscriber = firestore()
      .collection('notifications')
      .orderBy('createdAt', 'desc')
      .onSnapshot(querySnapshot => {
        const notificationsList = [];
        querySnapshot.forEach(doc => {
          notificationsList.push({ ...doc.data(), id: doc.id });
        });
        setNotifications(notificationsList);
        setLoading(false);
      });
    return () => subscriber();
  }, []);

  // --- NUEVA FUNCIÓN PARA BORRAR NOTIFICACIONES ---
  const handleDelete = (notificationId) => {
    // No pedimos confirmación para que sea más rápido, es una acción de baja importancia.
    firestore()
      .collection('notifications')
      .doc(notificationId)
      .delete()
      .catch(error => {
        console.error("Error deleting notification: ", error);
        Alert.alert("Error", "No se pudo borrar la notificación.");
      });
  };

  const renderItem = ({ item }) => (
    <View style={styles.notificationCard}>
      <Ionicons name="notifications-circle" size={40} color="#FFD700" style={styles.icon}/>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.date}>
          {item.createdAt ? format(item.createdAt.toDate(), "d MMM, yyyy 'a las' HH:mm", { locale: es }) : ''}
        </Text>
      </View>
      {/* --- NUEVO BOTÓN DE BORRAR --- */}
      <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
        <Ionicons name="close-circle" size={28} color="#888"/>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Notificaciones</Text>
        {loading ? <ActivityIndicator size="large" color="#FFD700" /> : 
          <FlatList
            data={notifications}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            ListEmptyComponent={<Text style={styles.emptyText}>No hay notificaciones nuevas.</Text>}
          />
        }
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A2540' },
    content: { flex: 1 },
    header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
    notificationCard: { 
        flexDirection: 'row', 
        backgroundColor: '#1E3A5F', 
        borderRadius: 10, 
        paddingVertical: 15,
        paddingLeft: 15,
        paddingRight: 10, // Menos padding a la derecha para el botón
        marginHorizontal: 15, 
        marginVertical: 8,
        alignItems: 'center' // Alinea verticalmente
    },
    icon: { marginRight: 15 },
    textContainer: { flex: 1 },
    title: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    message: { color: '#ccc', fontSize: 16, marginTop: 4 },
    date: { color: '#888', fontSize: 12, marginTop: 8, fontStyle: 'italic' },
    deleteButton: { // --- NUEVO ESTILO ---
        padding: 5,
        marginLeft: 10,
    },
    emptyText: { color: 'white', textAlign: 'center', fontSize: 16, marginTop: 50 },
    footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default NotificationsScreen;