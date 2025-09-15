import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ManageShopScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const subscriber = firestore()
      .collection('products')
      .onSnapshot(querySnapshot => {
        const productsList = [];
        querySnapshot.forEach(documentSnapshot => {
          productsList.push({ ...documentSnapshot.data(), id: documentSnapshot.id });
        });
        setProducts(productsList);
        setLoading(false);
      });
    return () => subscriber();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.productItem} onPress={() => navigation.navigate('EditProduct', { productId: item.id })}>
      <Image source={{ uri: item.imageUrl }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productDetails}>Precio: ${item.price.toFixed(2)}</Text>
        <Text style={styles.productDetails}>Stock: {item.stock}</Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Gestionar Tienda</Text>
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay productos en la tienda.</Text>}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      </View>
      {/* Botón Flotante para Añadir Nuevo Producto */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('EditProduct', { productId: null })}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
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
  productItem: { backgroundColor: 'white', borderRadius: 10, padding: 10, marginVertical: 8, marginHorizontal: 15, flexDirection: 'row', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
  productImage: {
    width: 60, // Ancho fijo
    height: 60, // Alto fijo
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: '#ddd', // Añadimos un color de fondo para ver si el componente se renderiza
    resizeMode: 'cover', // Asegura que la imagen cubra el área sin deformarse
  },
  productInfo: { flex: 1 },
  productName: { fontSize: 16, fontWeight: 'bold', color: '#0A2540' },
  productDetails: { fontSize: 14, color: '#555', marginTop: 4 },
  emptyText: { textAlign: 'center', color: '#555', marginTop: 50, fontSize: 16 },
  fab: { position: 'absolute', bottom: 90, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#0A2540', justifyContent: 'center', alignItems: 'center', elevation: 8 },
  footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
  footerButton: { backgroundColor: '#555', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ManageShopScreen;