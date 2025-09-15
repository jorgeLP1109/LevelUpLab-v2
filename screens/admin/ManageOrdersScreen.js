import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const ManageOrdersScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const subscriber = firestore()
      .collection('orders')
      .orderBy('createdAt', 'desc')
      .onSnapshot(
        // Callback de éxito
        querySnapshot => {
          // --- CORRECCIÓN DE SEGURIDAD ---
          // Verificamos que querySnapshot no sea nulo antes de iterar
          if (querySnapshot) {
            const ordersList = [];
            querySnapshot.forEach(doc => {
              ordersList.push({ ...doc.data(), id: doc.id });
            });
            setOrders(ordersList);
          }
          setLoading(false);
        },
        // Callback de error
        error => {
          console.error("Error fetching orders: ", error);
          Alert.alert("Error", "No se pudieron cargar los pedidos.");
          setLoading(false);
        }
      );
    return () => subscriber();
  }, []);

  const handleDeleteOrder = (orderId, productName) => {
    Alert.alert(
      "Confirmar Eliminación",
      `¿Estás seguro de que quieres eliminar el pedido de "${productName}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await firestore().collection('orders').doc(orderId).delete();
              Alert.alert('¡Eliminado!', 'El pedido ha sido eliminado correctamente.');
            } catch (error) {
              console.error("Error deleting order: ", error);
              Alert.alert('Error', 'No se pudo eliminar el pedido.');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <View style={styles.orderItem}>
      <View style={styles.orderInfo}>
        <Text style={styles.productName}>{item.productName}</Text>
        <Text style={styles.userInfo}>Usuario: {item.userName} ({item.userEmail})</Text>
        <Text style={styles.orderDate}>
          Fecha: {item.createdAt ? format(item.createdAt.toDate(), 'dd/MM/yyyy HH:mm', { locale: es }) : 'N/A'}
        </Text>
        <Text style={styles.orderStatus}>Estado: {item.status}</Text>
      </View>
      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => handleDeleteOrder(item.id, item.productName)}
      >
        <Ionicons name="trash-outline" size={24} color="#c0392b" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Gestionar Pedidos</Text>
        <FlatList
          data={orders}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay pedidos.</Text>}
        />
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Volver al Panel</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    loader: { flex: 1, justifyContent: 'center' },
    header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#ddd' },
    orderItem: { backgroundColor: 'white', borderRadius: 10, padding: 15, marginVertical: 8, marginHorizontal: 15, elevation: 2, flexDirection: 'row', alignItems: 'center' },
    orderInfo: { flex: 1 },
    productName: { fontSize: 18, fontWeight: 'bold', color: '#0A2540' },
    userInfo: { fontSize: 16, color: '#333', marginTop: 8 },
    orderDate: { fontSize: 14, color: '#777', marginTop: 8 },
    orderStatus: { fontSize: 14, color: 'orange', marginTop: 8, fontWeight: 'bold', textTransform: 'capitalize' },
    deleteButton: { padding: 10, marginLeft: 10 },
    emptyText: { textAlign: 'center', color: '#555', marginTop: 50, fontSize: 16 },
    footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#555', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ManageOrdersScreen;