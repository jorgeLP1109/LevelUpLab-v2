import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, ScrollView, Alert, Image, ActivityIndicator, Platform } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { launchImageLibrary } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';

const EditCoachScreen = ({ route, navigation }) => {
  const { coachId } = route.params;
  const isEditing = coachId != null;

  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [bio, setBio] = useState('');
  const [imageUri, setImageUri] = useState(null); // Para previsualizar
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(isEditing);

  useEffect(() => {
    if (isEditing) {
      const subscriber = firestore().collection('coaches').doc(coachId).onSnapshot(doc => {
        if (doc.exists) {
          const data = doc.data();
          setName(data.name || '');
          setSpecialty(data.specialty || '');
          setBio(data.bio || '');
          setImageUri(data.photoUrl || null);
        }
        setLoading(false);
      });
      return () => subscriber();
    }
  }, [coachId, isEditing]);

  const selectImage = () => {
    launchImageLibrary({ mediaType: 'photo' }, response => {
      if (response.didCancel || response.errorCode) return;
      setImageUri(response.assets[0].uri);
    });
  };

  const handleSave = async () => {
    if (!name || !specialty || !bio) {
      Alert.alert("Error", "Por favor, completa todos los campos.");
      return;
    }

    let photoUrl = imageUri;

    // Si la URI es local (file://), significa que es una imagen nueva y hay que subirla
    if (imageUri && imageUri.startsWith('file://')) {
      setUploading(true);
      const filename = imageUri.substring(imageUri.lastIndexOf('/') + 1);
      const uploadUri = Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri;
      const task = storage().ref(`coaches/${filename}`).putFile(uploadUri);
      
      try {
        await task;
        photoUrl = await storage().ref(`coaches/${filename}`).getDownloadURL();
      } catch (e) {
        console.error(e);
        setUploading(false);
        Alert.alert("Error", "No se pudo subir la imagen.");
        return;
      }
      setUploading(false);
    }

    const coachData = { name, specialty, bio, photoUrl };

    const task = isEditing ? 
        firestore().collection('coaches').doc(coachId).update(coachData) :
        firestore().collection('coaches').add(coachData);
    
    try {
      await task;
      Alert.alert("¡Éxito!", `El entrenador ha sido ${isEditing ? 'actualizado' : 'creado'}.`);
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo guardar la información.");
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#0A2540" style={styles.loader}/>

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{isEditing ? 'Editar Entrenador' : 'Añadir Entrenador'}</Text>
        <ScrollView>
          <View style={styles.form}>
            <TouchableOpacity style={styles.imageContainer} onPress={selectImage}>
                <Image source={{ uri: imageUri || 'https://via.placeholder.com/150' }} style={styles.image} />
                <View style={styles.editIcon}><Ionicons name="camera" size={20} color="#0A2540" /></View>
            </TouchableOpacity>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nombre Completo" />
            <TextInput style={styles.input} value={specialty} onChangeText={setSpecialty} placeholder="Especialidad (ej. CrossFit & Cardio)" />
            <TextInput style={[styles.input, styles.textArea]} value={bio} onChangeText={setBio} placeholder="Biografía del entrenador..." multiline={true} />
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}><Text style={styles.footerButtonText}>Cancelar</Text></TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={uploading}>
            {uploading ? <ActivityIndicator color="#0A2540"/> : <Text style={styles.saveButtonText}>Guardar</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    loader: { flex: 1, justifyContent: 'center' },
    header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20 },
    form: { padding: 20 },
    imageContainer: { alignItems: 'center', marginBottom: 20 },
    image: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#ddd' },
    editIcon: { position: 'absolute', bottom: 0, right: '35%', backgroundColor: '#FFD700', padding: 8, borderRadius: 20 },
    input: { backgroundColor: 'white', padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd', color: '#333' },
    textArea: { height: 120, textAlignVertical: 'top' },
    footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#888', padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    saveButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 10, alignItems: 'center', width: '48%' },
    saveButtonText: { color: '#0A2540', fontSize: 16, fontWeight: 'bold' }
});

export default EditCoachScreen;