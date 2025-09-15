import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, 
  TextInput, Alert, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { getServerTimestamp, createTimestamp } from '../utils/firebase-utils';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';

const ManageChildrenScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState([]);
  
  const [childName, setChildName] = useState('');
  const [birthDate, setBirthDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [childWeight, setChildWeight] = useState('');
  const [childHeight, setChildHeight] = useState('');
  const currentUser = auth().currentUser;

  useEffect(() => {
    if (!currentUser) return;
    const subscriber = firestore().collection('users').doc(currentUser.uid).collection('children').orderBy('createdAt', 'asc').onSnapshot(querySnapshot => {
      const childrenList = [];
      querySnapshot.forEach(documentSnapshot => {
        childrenList.push({ ...documentSnapshot.data(), id: documentSnapshot.id });
      });
      setChildren(childrenList);
      setLoading(false);
    });
    return () => subscriber();
  }, [currentUser]);
  
  // --- FUNCIÓN handleAddChild COMPLETA ---
  const handleAddChild = async () => {
    if (!childName.trim()) {
      Alert.alert('Nombre Requerido', 'Por favor, introduce el nombre de tu hijo/a.');
      return;
    }
    if (!currentUser) return;
    try {
      await firestore().collection('users').doc(currentUser.uid).collection('children').add({
        name: childName.trim(),
        birthDate: createTimestamp(birthDate),
        weight: parseFloat(childWeight) || null,
        height: parseFloat(childHeight) || null,
        createdAt: getServerTimestamp(),
      });
      
      setChildName('');
      setBirthDate(new Date());
      setChildWeight('');
      setChildHeight('');
      Alert.alert('¡Éxito!', `${childName.trim()} ha sido añadido/a.`);
    } catch (error) {
      console.error("Error adding child: ", error);
      Alert.alert('Error', 'No se pudo añadir al hijo/a. Intenta de nuevo.');
    }
  };

  // --- FUNCIÓN calculateAge COMPLETA ---
  const calculateAge = (date) => {
      if (!date || !date.toDate) return 'N/A';
      const birthDateValue = date.toDate();
      const today = new Date();
      let age = today.getFullYear() - birthDateValue.getFullYear();
      const m = today.getMonth() - birthDateValue.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDateValue.getDate())) {
          age--;
      }
      return age;
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.childItem} onPress={() => navigation.navigate('ChildDetail', { childId: item.id })}>
      <Ionicons name="person-circle" size={40} color="#FFD700" style={styles.childIcon} />
      <View>
        <Text style={styles.childName}>{item.name}</Text>
        <Text style={styles.childInfo}>Edad: {calculateAge(item.birthDate)} años</Text>
      </View>
    </TouchableOpacity>
  );

  const FormComponent = () => (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Añadir Nuevo Hijo/a</Text>
      <TextInput style={styles.input} placeholder="Nombre Completo" placeholderTextColor="#8898AA" value={childName} onChangeText={setChildName} />
      <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
        <Text style={styles.dateText}>Fecha de Nacimiento: {birthDate.toLocaleDateString('es-ES')}</Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker value={birthDate} mode="date" display="spinner" onChange={(event, selectedDate) => { setShowDatePicker(Platform.OS === 'ios'); setBirthDate(selectedDate || birthDate); }} />
      )}
      <View style={styles.rowInputs}>
        <TextInput style={styles.smallInput} placeholder="Peso (kg)" placeholderTextColor="#8898AA" value={childWeight} onChangeText={setChildWeight} keyboardType="numeric" />
        <TextInput style={styles.smallInput} placeholder="Altura (cm)" placeholderTextColor="#8898AA" value={childHeight} onChangeText={setChildHeight} keyboardType="numeric" />
      </View>
      <TouchableOpacity style={styles.addButton} onPress={handleAddChild}>
        <Text style={styles.addButtonText}>Añadir a la Familia</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.content}>
          <Text style={styles.header}>Hijos Enlazados</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#FFD700" style={{ flex: 1 }} />
          ) : (
            <FlatList
              data={children}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              ListEmptyComponent={<Text style={styles.emptyText}>Aún no has añadido a ningún hijo/a.</Text>}
              ListFooterComponent={FormComponent}
              contentContainerStyle={{ paddingHorizontal: 20 }}
            />
          )}
        </View>
        <View style={styles.footer}>
            <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
              <Text style={styles.footerButtonText}>Volver al Perfil</Text>
            </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A2540' },
  content: { flex: 1 },
  header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
  childItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E3A5F', padding: 15, borderRadius: 10, marginBottom: 10 },
  childIcon: { marginRight: 15 },
  childName: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  childInfo: { color: '#ccc', fontSize: 14, marginTop: 2 },
  emptyText: { color: 'white', textAlign: 'center', marginVertical: 20, fontSize: 16 },
  formContainer: { paddingVertical: 20, borderTopWidth: 1, borderTopColor: '#1E3A5F', marginTop: 20 },
  formTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  input: { backgroundColor: '#1E3A5F', color: 'white', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 15, height: 50, justifyContent: 'center' },
  dateText: { color: 'white', fontSize: 16 },
  rowInputs: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 10 },
  smallInput: { backgroundColor: '#1E3A5F', color: 'white', padding: 15, borderRadius: 8, fontSize: 16, width: '48%' },
  addButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  addButtonText: { color: '#0A2540', fontSize: 16, fontWeight: 'bold' },
  footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
  footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ManageChildrenScreen;