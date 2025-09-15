import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ChildDetailScreen = ({ route, navigation }) => {
  const { childId } = route.params;
  const [loading, setLoading] = useState(true);
  const [childData, setChildData] = useState(null);
  const [bookedClasses, setBookedClasses] = useState([]);
  const currentUser = auth().currentUser;

  useEffect(() => {
    if (!currentUser || !childId) { setLoading(false); return; }
    const userRef = firestore().collection('users').doc(currentUser.uid);
    const childRef = userRef.collection('children').doc(childId);

    const childSubscriber = childRef.onSnapshot(documentSnapshot => {
      setChildData(documentSnapshot.exists ? documentSnapshot.data() : null);
    });

    const bookingsSubscriber = childRef.collection('bookings').orderBy('startTime', 'asc').onSnapshot(querySnapshot => {
      const bookings = [];
      querySnapshot.forEach(documentSnapshot => {
        bookings.push({ ...documentSnapshot.data(), id: documentSnapshot.id });
      });
      setBookedClasses(bookings);
      setLoading(false);
    });

    return () => { childSubscriber(); bookingsSubscriber(); };
  }, [childId, currentUser]);

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }
  if (!childData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyText}>No se encontró la información del hijo/a.</Text>
      </SafeAreaView>
    );
  }

  const renderBookingItem = ({ item }) => (
    <View style={styles.classItem}>
      <View style={styles.timeContainer}>
        <Text style={styles.dayText}>{format(item.startTime.toDate(), 'dd')}</Text>
        <Text style={styles.monthText}>{format(item.startTime.toDate(), 'MMM', { locale: es })}</Text>
      </View>
      <View style={styles.detailsContainer}>
        <Text style={styles.className}>{item.name}</Text>
        <Text style={styles.classTime}>Instructor: {item.instructor}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{childData.name}</Text>
        <FlatList
          ListHeaderComponent={
            <>
              <View style={styles.infoContainer}>
                <Text style={styles.infoTitle}>Información Personal</Text>
                <Text style={styles.infoText}>Edad: {childData.age} años</Text>
                <Text style={styles.infoText}>Peso: {childData.weight ? `${childData.weight} kg` : 'No especificado'}</Text>
                <Text style={styles.infoText}>Altura: {childData.height ? `${childData.height} cm` : 'No especificado'}</Text>
              </View>
              <Text style={styles.subHeader}>Clases Reservadas</Text>
            </>
          }
          data={bookedClasses}
          renderItem={renderBookingItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No tiene clases reservadas.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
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
    infoContainer: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 20, marginHorizontal: 20, marginBottom: 20 },
    infoTitle: { fontSize: 18, fontWeight: 'bold', color: 'white', marginBottom: 10 },
    infoText: { fontSize: 16, color: '#ccc', marginBottom: 5 },
    subHeader: { fontSize: 20, fontWeight: 'bold', color: 'white', marginHorizontal: 20, marginBottom: 10 },
    classItem: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 15, marginVertical: 8, marginHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
    timeContainer: { alignItems: 'center', paddingRight: 15, marginRight: 15, borderRightWidth: 1, borderRightColor: '#FFD700', width: 60 },
    dayText: { color: 'white', fontSize: 22, fontWeight: 'bold' },
    monthText: { color: '#FFD700', fontSize: 12, textTransform: 'uppercase' },
    detailsContainer: { flex: 1 },
    className: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    classTime: { color: '#ccc', fontSize: 14, marginTop: 4 },
    emptyText: { color: 'white', textAlign: 'center', marginTop: 30, fontSize: 16, fontStyle: 'italic' },
    footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ChildDetailScreen;