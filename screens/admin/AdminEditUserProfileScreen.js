import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, Alert, Platform, ScrollView, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { getServerTimestamp } from '../../utils/firebase-utils';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from 'react-native-vector-icons/Ionicons';

const AdminEditUserProfileScreen = ({ route, navigation }) => {
  const { userId } = route.params; // Recibimos el userId del usuario a editar
  
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState(new Date());
  const [height, setHeight] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Campos específicos para el registro de progreso por el admin
  const [newWeight, setNewWeight] = useState('');
  const [newBodyFat, setNewBodyFat] = useState('');
  const [coachNotes, setCoachNotes] = useState('');

  const userRef = firestore().collection('users').doc(userId);

  useEffect(() => {
    const subscriber = userRef.onSnapshot(doc => {
      if (doc.exists) {
        const data = doc.data();
        setFullName(data.fullName || '');
        setBirthDate(data.birthDate ? data.birthDate.toDate() : new Date());
        setHeight(data.height?.toString() || '');
        setCoachNotes(data.coachNotes || ''); // Cargamos las notas existentes
      }
      setLoading(false);
    });
    return () => subscriber();
  }, [userId]);

  const handleSave = async () => {
    try {
      // Actualizamos los datos del perfil
      await userRef.update({
        fullName: fullName.trim(),
        birthDate: birthDate,
        height: parseFloat(height),
        coachNotes: coachNotes.trim(), // Guardamos las notas
      });

      // Si se ingresó un nuevo peso o grasa, creamos una nueva entrada
      if (newWeight.trim() || newBodyFat.trim()) {
        await userRef.collection('progressEntries').add({
          date: getServerTimestamp(),
          weight: parseFloat(newWeight) || null,
          bodyFat: parseFloat(newBodyFat) || null,
          addedBy: 'admin', // Opcional: para saber quién añadió el registro
        });
      }

      Alert.alert('¡Guardado!', 'El perfil del usuario ha sido actualizado.');
      navigation.goBack();
    } catch (error) {
      console.error("Error updating profile by admin: ", error);
      Alert.alert("Error", "No se pudo guardar el perfil del usuario.");
    }
  };
  
  if (loading) return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Editar Perfil de Usuario</Text>
        <ScrollView>
          <View style={styles.form}>
            <Text style={styles.label}>Datos de {fullName}</Text>
            <TextInput style={styles.input} value={height} onChangeText={setHeight} placeholder="Altura (cm)" keyboardType="numeric" />
            
            <Text style={styles.label}>Registrar Nuevo Progreso</Text>
            <TextInput style={styles.input} value={newWeight} onChangeText={setNewWeight} placeholder="Nuevo Peso (kg)" keyboardType="numeric" />
            <TextInput style={styles.input} value={newBodyFat} onChangeText={setNewBodyFat} placeholder="Nuevo % Grasa Corporal" keyboardType="numeric" />

            <Text style={styles.label}>Notas del Entrenador</Text>
            <TextInput style={[styles.input, styles.textArea]} value={coachNotes} onChangeText={setCoachNotes} placeholder="Añadir observaciones o recomendaciones..." multiline={true} />
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}><Text style={styles.footerButtonText}>Cancelar</Text></TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}><Text style={styles.saveButtonText}>Guardar</Text></TouchableOpacity>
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
    label: { fontSize: 18, fontWeight: 'bold', color: '#0A2540', marginTop: 15, marginBottom: 10 },
    input: { backgroundColor: 'white', padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd', color: '#333' },
    textArea: { height: 100, textAlignVertical: 'top' },
    footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#888', padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    saveButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 10, alignItems: 'center', width: '48%' },
    saveButtonText: { color: '#0A2540', fontSize: 16, fontWeight: 'bold' }
});

export default AdminEditUserProfileScreen;