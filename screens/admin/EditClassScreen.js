import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TextInput, 
  TouchableOpacity, ScrollView, Alert, Platform 
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';

const EditClassScreen = ({ route, navigation }) => {
  const { classId } = route.params;
  const isEditing = classId != null;

  const [name, setName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [duration, setDuration] = useState('');
  const [capacity, setCapacity] = useState('');
  const [startTime, setStartTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  useEffect(() => {
    if (isEditing) {
      const subscriber = firestore().collection('classes').doc(classId).onSnapshot(doc => {
        if (doc.exists) {
          const data = doc.data();
          setName(data.name || '');
          setInstructor(data.instructor || '');
          setCategory(data.category || '');
          setLevel(data.level || '');
          setDuration(data.duration?.toString() || '');
          setCapacity(data.capacity?.toString() || '');
          setStartTime(data.startTime ? data.startTime.toDate() : new Date());
        }
      });
      return () => subscriber();
    } else {
        const currentUser = auth().currentUser;
        if(currentUser?.displayName) {
            setInstructor(currentUser.displayName);
        }
    }
  }, [classId, isEditing]);

  const handleSave = async () => {
    if (!name || !instructor || !duration || !capacity) {
        Alert.alert("Error", "Por favor, completa todos los campos requeridos.");
        return;
    }
    
    const classData = {
        name: name.trim(),
        instructor: instructor.trim(),
        category: category.trim(),
        level: level.trim(),
        duration: parseInt(duration, 10),
        capacity: parseInt(capacity, 10),
        startTime: startTime,
        // Solo establece attendeeCount en 0 si es una clase nueva
        ...(!isEditing && { attendeeCount: 0 })
    };

    try {
        if (isEditing) {
            await firestore().collection('classes').doc(classId).update(classData);
        } else {
            await firestore().collection('classes').add(classData);
        }
        Alert.alert("¡Éxito!", `La clase ha sido ${isEditing ? 'actualizada' : 'creada'}.`);
        navigation.goBack();
    } catch(error) {
        console.error("Error saving class: ", error);
        Alert.alert("Error", "No se pudo guardar la clase.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{isEditing ? 'Editar Clase' : 'Crear Nueva Clase'}</Text>
        <ScrollView>
          <View style={styles.form}>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nombre de la Clase" placeholderTextColor="#aaa"/>
            <TextInput style={styles.input} value={instructor} onChangeText={setInstructor} placeholder="Nombre del Instructor" placeholderTextColor="#aaa"/>
            <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="Categoría (ej. Cardio)" placeholderTextColor="#aaa"/>
            <TextInput style={styles.input} value={level} onChangeText={setLevel} placeholder="Nivel (ej. Principiante)" placeholderTextColor="#aaa"/>
            <TextInput style={styles.input} value={duration} onChangeText={setDuration} placeholder="Duración (minutos)" keyboardType="numeric" placeholderTextColor="#aaa"/>
            <TextInput style={styles.input} value={capacity} onChangeText={setCapacity} placeholder="Capacidad (cupos)" keyboardType="numeric" placeholderTextColor="#aaa"/>
            
            <Text style={styles.dateLabel}>Fecha y Hora de Inicio:</Text>
            <View style={styles.dateContainer}>
                <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowDatePicker(true)}>
                    <Text style={styles.datePickerText}>{startTime.toLocaleDateString('es-ES')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowTimePicker(true)}>
                    <Text style={styles.datePickerText}>{startTime.toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'})}</Text>
                </TouchableOpacity>
            </View>

            {showDatePicker && (<DateTimePicker value={startTime} mode="date" display="default" onChange={(e, d) => { setShowDatePicker(Platform.OS === 'ios'); if(d) setStartTime(d); }} />)}
            {showTimePicker && (<DateTimePicker value={startTime} mode="time" display="default" onChange={(e, d) => { setShowTimePicker(Platform.OS === 'ios'); if(d) setStartTime(d); }} />)}
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
          <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
            <Ionicons name="close-circle-outline" size={22} color="white" />
            <Text style={styles.footerButtonText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Guardar Clase</Text>
          </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20 },
    form: { padding: 20 },
    input: { backgroundColor: 'white', padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd', color: '#333' },
    dateLabel: { fontSize: 16, color: '#555', marginBottom: 10, fontWeight: '500' },
    dateContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    datePickerButton: { backgroundColor: 'white', padding: 15, borderRadius: 10, width: '48%', alignItems: 'center', borderWidth: 1, borderColor: '#ddd' },
    datePickerText: { fontSize: 16, color: '#333' },
    footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#888', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, width: '48%' },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
    saveButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 10, alignItems: 'center', width: '48%' },
    saveButtonText: { color: '#0A2540', fontSize: 16, fontWeight: 'bold' }
});

export default EditClassScreen;