import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, 
  Alert, ActivityIndicator, Modal, FlatList, ScrollView 
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { createIncrement } from '../utils/firebase-increment';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ClassDetailScreen = ({ route, navigation }) => {
  const { classId } = route.params;
  const [classLoading, setClassLoading] = useState(true);
  const [classData, setClassData] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [familyLoading, setFamilyLoading] = useState(false);
  const [familyMembers, setFamilyMembers] = useState([]);
  const currentUser = auth().currentUser;

  useEffect(() => {
    const subscriber = firestore()
      .collection('classes')
      .doc(classId)
      .onSnapshot(documentSnapshot => {
        setClassData(documentSnapshot.exists ? documentSnapshot.data() : null);
        setClassLoading(false);
      });
    
    // Desuscribirse al salir de la pantalla para evitar fugas de memoria
    return () => subscriber();
  }, [classId]);

  const onOpenBookingModal = async () => {
    if (!currentUser) {
      Alert.alert("Error", "Debes iniciar sesión para continuar.");
      return;
    }

    setFamilyLoading(true);
    setModalVisible(true);

    try {
      const userDoc = await firestore().collection('users').doc(currentUser.uid).get();
      const self = { id: currentUser.uid, name: userDoc.data()?.fullName || 'Yo', isParent: true };
      
      const childrenSnapshot = await firestore().collection('users').doc(currentUser.uid).collection('children').get();
      const children = childrenSnapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name, isParent: false }));
      
      setFamilyMembers([self, ...children]);
    } catch (error) {
      console.error("Error fetching family members:", error);
      Alert.alert("Error", "No se pudo cargar la lista de familiares.");
    } finally {
      setFamilyLoading(false);
    }
  };

  const handleSelectAttendee = async (attendee) => {
    setModalVisible(false);
    
    try {
      const classRef = firestore().collection('classes').doc(classId);
      const classDoc = await classRef.get();
      
      if (!classDoc.exists) {
          Alert.alert("Error", "Esta clase ya no existe.");
          return;
      }
      const currentClassData = classDoc.data();

      if (currentClassData.attendeeCount >= currentClassData.capacity) {
        Alert.alert('Clase Llena', 'Lo sentimos, ya no hay cupos disponibles para esta clase.');
        return;
      }

      const collectionPath = attendee.isParent ? `users/${currentUser.uid}/bookings` : `users/${currentUser.uid}/children/${attendee.id}/bookings`;
      const bookingQuery = await firestore().collection(collectionPath).where('classId', '==', classId).limit(1).get();

      if (!bookingQuery.empty) {
        Alert.alert('Ya inscrito/a', `${attendee.name} ya tiene una reserva para esta clase.`);
        return;
      }

      Alert.alert('Confirmar Reserva', `¿Reservar "${classData.name}" para ${attendee.name}?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sí, Reservar', onPress: () => bookClassFor(attendee, classRef) }
      ]);

    } catch (error) {
      console.error("Error verifying booking:", error);
      Alert.alert("Error", "Ocurrió un error al verificar la reserva.");
    }
  };

  const bookClassFor = (attendee, classRef) => {
    const collectionPath = attendee.isParent ? `users/${currentUser.uid}/bookings` : `users/${currentUser.uid}/children/${attendee.id}/bookings`;

    firestore().collection(collectionPath).add({
      classId: classId,
      name: classData.name,
      instructor: classData.instructor,
      startTime: classData.startTime,
    })
    .then(() => {
      classRef.update({
        attendeeCount: createIncrement(1)
      });
      Alert.alert('¡Éxito!', `La clase ha sido reservada para ${attendee.name}.`);
      navigation.navigate('MainTabs', { screen: 'MyClasses' });
    })
    .catch(error => {
      console.error("Error al reservar: ", error);
      Alert.alert("Error", "No se pudo completar la reserva.");
    });
  };

  if (classLoading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  if (!classData) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.errorText}>No se encontró la clase.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.className}>{classData.name}</Text>
        <Text style={styles.category}>{classData.category}</Text>
        <View style={styles.detailRow}><Ionicons name="person-circle-outline" size={24} color="#FFD700" /><Text style={styles.detailText}>Instructor: {classData.instructor}</Text></View>
        <View style={styles.detailRow}><Ionicons name="calendar-outline" size={24} color="#FFD700" /><Text style={styles.detailText}>{format(classData.startTime.toDate(), "EEEE, d 'de' MMMM", { locale: es })}</Text></View>
        <View style={styles.detailRow}><Ionicons name="time-outline" size={24} color="#FFD700" /><Text style={styles.detailText}>{format(classData.startTime.toDate(), 'p', { locale: es })} ({classData.duration} min)</Text></View>
        <View style={styles.detailRow}><Ionicons name="ribbon-outline" size={24} color="#FFD700" /><Text style={styles.detailText}>Nivel: {classData.level}</Text></View>
        <View style={styles.detailRow}><Ionicons name="stats-chart-outline" size={24} color="#FFD700" /><Text style={styles.detailText}>Cupos: {classData.attendeeCount} / {classData.capacity}</Text></View>
      </ScrollView>

      <TouchableOpacity style={styles.bookButton} onPress={onOpenBookingModal}>
        <Text style={styles.bookButtonText}>Reservar Ahora</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent={true} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>¿Para quién es la reserva?</Text>
            {familyLoading ? <ActivityIndicator size="small" color="#FFD700" /> : <FlatList data={familyMembers} keyExtractor={(item) => item.id} renderItem={({ item }) => (<TouchableOpacity style={styles.attendeeButton} onPress={() => handleSelectAttendee(item)}><Text style={styles.attendeeName}>{item.name}</Text></TouchableOpacity>)} />}
            <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}><Text style={styles.closeButtonText}>Cerrar</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A2540' },
    loader: { flex: 1, justifyContent: 'center', backgroundColor: '#0A2540' },
    backButton: { position: 'absolute', top: 15, left: 15, zIndex: 1, padding: 5 },
    className: { fontSize: 32, fontWeight: 'bold', color: 'white', textAlign: 'center', marginTop: 60, marginBottom: 10, paddingHorizontal: 20 },
    category: { fontSize: 18, color: '#FFD700', textAlign: 'center', marginBottom: 40, fontStyle: 'italic' },
    detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingHorizontal: 20 },
    detailText: { color: 'white', fontSize: 18, marginLeft: 15 },
    bookButton: { backgroundColor: '#FFD700', padding: 18, borderRadius: 10, alignItems: 'center', margin: 20 },
    bookButtonText: { color: '#0A2540', fontSize: 18, fontWeight: 'bold' },
    errorText: { color: 'red', textAlign: 'center', marginTop: 100 },
    modalContainer: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)' },
    modalContent: { width: '100%', backgroundColor: '#1E3A5F', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '60%' },
    modalTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    attendeeButton: { backgroundColor: '#0A2540', padding: 15, borderRadius: 8, marginBottom: 10 },
    attendeeName: { color: '#FFD700', fontSize: 18, textAlign: 'center' },
    closeButton: { marginTop: 10, padding: 10, backgroundColor: '#c0392b', borderRadius: 8 },
    closeButtonText: { color: 'white', fontSize: 16, textAlign: 'center', fontWeight: 'bold' }
});

export default ClassDetailScreen;