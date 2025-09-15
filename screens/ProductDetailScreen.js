import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  ActivityIndicator, Image, TouchableOpacity, Alert 
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { getServerTimestamp, increment } from '../utils/firebase-utils';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ProductDetailScreen = ({ route, navigation }) => {
  const { productId } = route.params;
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);

  useEffect(() => {
    const subscriber = firestore()
      .collection('products')
      .doc(productId)
      .onSnapshot(documentSnapshot => {
        if (documentSnapshot.exists) {
          setProduct(documentSnapshot.data());
        } else {
          Alert.alert("Error", "Este producto ya no está disponible.");
          navigation.goBack();
        }
        setLoading(false);
      });
      
    return () => subscriber();
  }, [productId]);

  const handlePurchase = () => {
    const currentUser = auth().currentUser;
    if (!currentUser) {
        Alert.alert("Acción Requerida", "Debes iniciar sesión para poder comprar.");
        return;
    }

    if (product.stock <= 0) {
        Alert.alert("Sin Stock", "Lo sentimos, este producto no está disponible en este momento.");
        return;
    }

    Alert.alert(
        "Confirmar Compra",
        `¿Estás seguro de que quieres comprar "${product.name}" por $${product.price.toFixed(2)}?`,
        [
            { text: "Cancelar", style: "cancel" },
            { 
                text: "Sí, Comprar", 
                onPress: async () => {
                    try {
                        await firestore().collection('orders').add({
                            userId: currentUser.uid,
                            userName: currentUser.displayName || 'N/A',
                            userEmail: currentUser.email,
                            productId: productId,
                            productName: product.name,
                            price: product.price,
                            status: 'pending',
                            createdAt: getServerTimestamp(),
                        });

                        await firestore().collection('products').doc(productId).update({
                            stock: increment(-1),
                        });

                        Alert.alert('¡Gracias por tu compra!', 'Tu pedido ha sido registrado. Puedes recogerlo en el gimnasio.');
                        navigation.goBack();
                    } catch (error) {
                        console.error("Error creating order: ", error);
                        Alert.alert("Error", "No se pudo procesar tu pedido. Inténtalo de nuevo.");
                    }
                } 
            }
        ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  if (!product) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{product.name}</Text>
        <ScrollView>
          <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
          <View style={styles.detailsContainer}>
            <Text style={styles.productPrice}>${product.price.toFixed(2)}</Text>
            <View style={styles.stockContainer}>
              <Ionicons name="checkmark-circle" size={20} color="lightgreen" />
              <Text style={styles.stockText}>Disponibles: {product.stock}</Text>
            </View>
            <Text style={styles.descriptionTitle}>Descripción</Text>
            <Text style={styles.descriptionText}>{product.description}</Text>
          </View>
        </ScrollView>
      </View>

      {/* --- FOOTER FIJO CON AMBOS BOTONES --- */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.purchaseButton} onPress={handlePurchase}>
          <Text style={styles.purchaseButtonText}>Comprar Ahora</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Volver a la Tienda</Text>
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
  productImage: { width: '100%', height: 300 },
  detailsContainer: { padding: 20 },
  productPrice: { color: '#FFD700', fontSize: 24, fontWeight: 'bold', marginBottom: 20, marginTop: 10 },
  stockContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, backgroundColor: '#1E3A5F', padding: 10, borderRadius: 8, alignSelf: 'flex-start' },
  stockText: { color: 'lightgreen', fontSize: 16, marginLeft: 8 },
  descriptionTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 10, borderTopWidth: 1, borderTopColor: '#1E3A5F', paddingTop: 20 },
  descriptionText: { color: '#ccc', fontSize: 16, lineHeight: 24, paddingBottom: 20 },
  footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
  purchaseButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  purchaseButtonText: { color: '#0A2540', fontSize: 18, fontWeight: 'bold' },
  footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ProductDetailScreen;