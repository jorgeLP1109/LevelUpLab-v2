import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { format } from 'date-fns';
import Ionicons from 'react-native-vector-icons/Ionicons';

const BookingScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    const subscriber = firestore()
      .collection('classes')
      .orderBy('startTime', 'asc')
      .onSnapshot(querySnapshot => {
        const classesList = [];
        querySnapshot.forEach(documentSnapshot => {
            const classData = documentSnapshot.data();
            if (classData && classData.startTime && classData.startTime.toDate) {
                classesList.push({ ...classData, id: documentSnapshot.id });
            }
        });
        setClasses(classesList);
        setLoading(false);
      }, error => {
        console.error("BookingScreen Firestore Error: ", error);
        setLoading(false);
      });
    return () => subscriber();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }
  
  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.classItem}
      onPress={() => navigation.navigate('ClassDetail', { classId: item.id })}
    >
      <View style={styles.timeContainer}>
        <Text style={styles.timeText}>{format(item.startTime.toDate(), 'HH:mm')}</Text>
      </View>
      <View style={styles.detailsContainer}>
        <Text style={styles.className}>{item.name}</Text>
        <Text style={styles.classInstructor}>Instructor: {item.instructor}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Reservar Clase</Text>
        <FlatList
          data={classes}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay clases disponibles.</Text>}
        />
      </View>
      {/* --- FOOTER FIJO CON BOTÓN DE RETROCEDER --- */}
      <View style={styles.footer}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
            <Text style={styles.backButtonText}>Volver</Text>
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
    classItem: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 15, marginVertical: 8, marginHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
    timeContainer: { paddingRight: 15, borderRightWidth: 1, borderRightColor: '#FFD700' },
    timeText: { color: '#FFD700', fontSize: 22, fontWeight: 'bold' },
    detailsContainer: { paddingLeft: 15, flex: 1 },
    className: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    classInstructor: { color: '#ccc', fontSize: 14, marginTop: 4 },
    emptyText: { textAlign: 'center', color: 'white', marginTop: 50, fontSize: 16 },
    footer: {
        padding: 15,
        backgroundColor: '#0A2540',
        borderTopWidth: 1,
        borderTopColor: '#1E3A5F',
    },
    backButton: {
        backgroundColor: '#1E3A5F',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 10,
    },
    backButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    }
});

export default BookingScreen;