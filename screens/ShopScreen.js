import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, Image, TouchableOpacity, Dimensions } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ShopScreen = ({ navigation }) => {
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
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Tienda</Text>
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay productos disponibles.</Text>}
        />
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
  loader: { flex: 1, justifyContent: 'center', backgroundColor: '#0A2540' },
  header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
  row: { flex: 1, justifyContent: "space-around", paddingHorizontal: 10 },
  productCard: { backgroundColor: '#1E3A5F', borderRadius: 10, width: (Dimensions.get('window').width / 2) - 20, marginVertical: 10, overflow: 'hidden' },
  productImage: { width: '100%', height: 150 },
  productInfo: { padding: 10 },
  productName: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  productPrice: { color: '#FFD700', fontSize: 18, fontWeight: 'bold', marginTop: 5 },
  emptyText: { textAlign: 'center', color: 'white', marginTop: 50, fontSize: 16 },
  footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
  footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ShopScreen;