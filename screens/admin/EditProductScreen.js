import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TextInput, 
  TouchableOpacity, Alert, ScrollView, ActivityIndicator, Platform 
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const EditProductScreen = ({ route, navigation }) => {
  // Si nos pasan un productId, estamos editando. Si no (es null), estamos creando.
  const { productId } = route.params;
  const isEditing = !!productId;

  const [loading, setLoading] = useState(isEditing); // Solo cargamos datos si estamos editando
  const [saving, setSaving] = useState(false);
  
  // Estado para manejar todos los campos del producto
  const [product, setProduct] = useState({
    name: '',
    price: '',
    stock: '',
    description: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (isEditing) {
      const subscriber = firestore()
        .collection('products')
        .doc(productId)
        .onSnapshot(doc => {
          if (doc.exists) {
            const data = doc.data();
            setProduct({
              name: data.name || '',
              price: data.price?.toString() || '',
              stock: data.stock?.toString() || '',
              description: data.description || '',
              imageUrl: data.imageUrl || '',
            });
          }
          setLoading(false);
        });
      // Desuscribirse al salir
      return () => subscriber();
    }
  }, [productId]);

  // Función para manejar los cambios en los inputs
  const handleInputChange = (field, value) => {
    setProduct(prevState => ({
      ...prevState,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (!product.name || !product.price || !product.stock) {
      Alert.alert('Campos Requeridos', 'Nombre, precio y stock son obligatorios.');
      return;
    }
    setSaving(true);
    
    const dataToSave = {
      name: product.name.trim(),
      price: parseFloat(product.price),
      stock: parseInt(product.stock, 10),
      description: product.description.trim(),
      imageUrl: product.imageUrl.trim() || 'https://via.placeholder.com/200',
    };

    try {
      if (isEditing) {
        // Actualiza un producto existente
        await firestore().collection('products').doc(productId).update(dataToSave);
      } else {
        // Añade un producto nuevo
        await firestore().collection('products').add(dataToSave);
      }
      Alert.alert('¡Éxito!', `Producto ${isEditing ? 'actualizado' : 'creado'} correctamente.`);
      navigation.goBack();
    } catch (error) {
      console.error("Error saving product: ", error);
      Alert.alert('Error', 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Eliminar Producto",
      "¿Estás seguro de que quieres eliminar este producto? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await firestore().collection('products').doc(productId).delete();
              Alert.alert('¡Eliminado!', 'El producto ha sido eliminado.');
              navigation.goBack();
            } catch (error) {
              console.error("Error deleting product: ", error);
              Alert.alert('Error', 'No se pudo eliminar el producto.');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{isEditing ? 'Editar Producto' : 'Añadir Producto'}</Text>
        <ScrollView>
          <View style={styles.form}>
            <TextInput style={styles.input} placeholder="Nombre del Producto" value={product.name} onChangeText={value => handleInputChange('name', value)} placeholderTextColor="#8898AA" />
            <TextInput style={styles.input} placeholder="Precio (ej. 25.00)" value={product.price} onChangeText={value => handleInputChange('price', value)} keyboardType="numeric" placeholderTextColor="#8898AA" />
            <TextInput style={styles.input} placeholder="Stock (Cantidad)" value={product.stock} onChangeText={value => handleInputChange('stock', value)} keyboardType="numeric" placeholderTextColor="#8898AA" />
            <TextInput style={styles.input} placeholder="URL de la Imagen" value={product.imageUrl} onChangeText={value => handleInputChange('imageUrl', value)} placeholderTextColor="#8898AA" />
            <TextInput style={[styles.input, styles.textArea]} placeholder="Descripción del Producto" value={product.description} onChangeText={value => handleInputChange('description', value)} multiline={true} placeholderTextColor="#8898AA" />
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator color="#0A2540" /> : <Text style={styles.saveButtonText}>Guardar</Text>}
        </TouchableOpacity>
      </View>
      {/* Solo mostramos el botón de eliminar si estamos editando */}
      {isEditing && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color="white" />
          <Text style={styles.deleteButtonText}>Eliminar Producto</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  content: { flex: 1 },
  loader: { flex: 1, justifyContent: 'center' },
  header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  form: { padding: 20 },
  input: { backgroundColor: 'white', color: '#0A2540', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  textArea: { height: 100, textAlignVertical: 'top' },
  footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd', flexDirection: 'row', justifyContent: 'space-between' },
  footerButton: { backgroundColor: '#555', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, flex: 0.48 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  saveButton: { backgroundColor: '#27ae60', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, flex: 0.48 },
  saveButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  deleteButton: { backgroundColor: '#c0392b', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, margin: 15, marginTop: 0 },
  deleteButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default EditProductScreen;