import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, SafeAreaView, 
  ActivityIndicator, TouchableOpacity, Alert 
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { createIncrement } from '../utils/firebase-increment';
import Ionicons from 'react-native-vector-icons/Ionicons';

const MyClassesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [allBookings, setAllBookings] = useState([]);
  const currentUser = auth().currentUser;

  // Se usa 'addListener' para recargar los datos cada vez que esta pestaña se enfoca
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchAllBookings();
    });

    return unsubscribe;
  }, [navigation]);

  const fetchAllBookings = async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    // No ponemos setLoading(true) aquí para evitar el parpadeo al re-enfocar la pantalla,
    // solo en la carga inicial que se gestiona con el estado por defecto.

    try {
      const userRef = firestore().collection('users').doc(currentUser.uid);
      const parentBookingsPromise = userRef.collection('bookings').get();
      const childrenPromise = userRef.collection('children').get();

      const [parentBookingsSnapshot, childrenSnapshot] = await Promise.all([
        parentBookingsPromise,
        childrenPromise
      ]);

      let familyBookings = [];

      parentBookingsSnapshot.forEach(doc => {
        const bookingData = doc.data();
        if (bookingData && bookingData.startTime?.toDate) {
          familyBookings.push({ ...bookingData, id: doc.id, attendeeName: currentUser.displayName || 'Yo', collectionPath: doc.ref.path });
        }
      });

      if (!childrenSnapshot.empty) {
        const childrenBookingPromises = childrenSnapshot.docs.map(childDoc => 
          userRef.collection('children').doc(childDoc.id).collection('bookings').get()
        );
        const childrenBookingsSnapshots = await Promise.all(childrenBookingPromises);
        childrenBookingsSnapshots.forEach((snapshot, index) => {
          const childData = childrenSnapshot.docs[index].data();
          snapshot.forEach(doc => {
            const bookingData = doc.data();
            if (bookingData && bookingData.startTime?.toDate) {
              familyBookings.push({ ...bookingData, id: doc.id, attendeeName: childData.name, collectionPath: doc.ref.path });
            }
          });
        });
      }
      
      familyBookings.sort((a, b) => a.startTime.toDate() - b.startTime.toDate());
      setAllBookings(familyBookings);

    } catch (error) {
      console.error("Error fetching family bookings: ", error);
      Alert.alert("Error", "No se pudieron cargar las reservas familiares.");
    } finally {
      setLoading(false);
    }
  };

  // --- FUNCIÓN DE CANCELACIÓN MEJORADA CON TRANSACCIÓN ---
  const handleCancelBooking = (bookingData) => {
    const { collectionPath, name, attendeeName, classId } = bookingData;
    if (!classId) {
        Alert.alert("Error", "No se puede cancelar la reserva, información incompleta.");
        return;
    }
    Alert.alert( `Cancelar Reserva de ${attendeeName}`, `¿Seguro que quieres cancelar la clase ${name}?`,
      [ { text: "No", style: "cancel" },
        {
          text: "Sí, Cancelar",
          onPress: async () => {
            try {
              const bookingRef = firestore().doc(collectionPath);
              const classRef = firestore().collection('classes').doc(classId);

              // Usamos una transacción para leer y luego escribir de forma segura
              await firestore().runTransaction(async (transaction) => {
                const classDoc = await transaction.get(classRef);
                if (!classDoc.exists) {
                  throw "¡La clase no existe!";
                }
                
                const currentAttendeeCount = classDoc.data().attendeeCount;
                
                // Solo decrementamos si el contador es mayor que 0
                if (currentAttendeeCount > 0) {
                  transaction.update(classRef, {
                    attendeeCount: createIncrement(-1)
                  });
                }
                transaction.delete(bookingRef);
              });
              
              Alert.alert("¡Cancelada!", "La reserva ha sido cancelada.");
              fetchAllBookings(); // Recargamos la lista manualmente tras el éxito

            } catch (error) {
              console.error("Error cancelling booking transaction: ", error);
              Alert.alert("Error", "No se pudo cancelar la reserva.");
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }
  
  const renderItem = ({ item }) => (
    <View style={styles.classItem}>
      <View style={styles.timeContainer}>
        <Text style={styles.dayText}>{format(item.startTime.toDate(), 'dd')}</Text>
        <Text style={styles.monthText}>{format(item.startTime.toDate(), 'MMM', { locale: es })}</Text>
      </View>
      <View style={styles.detailsContainer}>
        <Text style={styles.className}>{item.name}</Text>
        <Text style={styles.attendeeText}>Para: {item.attendeeName}</Text>
        <Text style={styles.classTime}>{item.instructor ? `Instructor: ${item.instructor}` : format(item.startTime.toDate(), 'HH:mm') + 'h'}</Text>
      </View>
      <TouchableOpacity style={styles.cancelButton} onPress={() => handleCancelBooking(item)}>
        <Ionicons name="trash-outline" size={24} color="#e74c3c" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Reservas Familiares</Text>
        <FlatList
          data={allBookings}
          renderItem={renderItem}
          keyExtractor={(item) => item.collectionPath}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay clases reservadas para la familia.</Text>}
        />
      </View>
      {/* No añadimos footer de 'Volver' aquí porque es una pantalla principal del Tab Navigator */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A2540' },
    content: { flex: 1 },
    loader: { flex: 1, justifyContent: 'center', backgroundColor: '#0A2540' },
    header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', marginVertical: 20, paddingHorizontal: 20 },
    classItem: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 15, marginVertical: 8, marginHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
    timeContainer: { alignItems: 'center', justifyContent: 'center', paddingRight: 15, marginRight: 15, borderRightWidth: 1, borderRightColor: '#FFD700', width: 60 },
    dayText: { color: 'white', fontSize: 24, fontWeight: 'bold' },
    monthText: { color: '#FFD700', fontSize: 14, textTransform: 'uppercase' },
    detailsContainer: { flex: 1 },
    className: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
    attendeeText: { color: '#FFD700', fontSize: 16, fontWeight: 'bold', marginVertical: 4 },
    classTime: { color: '#ccc', fontSize: 14 },
    cancelButton: { padding: 10 },
    emptyText: { textAlign: 'center', color: 'white', marginTop: 50, fontSize: 16 }
});

export default MyClassesScreen;