import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ManageClassesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    const subscriber = firestore()
      .collection('classes')
      .orderBy('startTime', 'desc')
      .onSnapshot(querySnapshot => {
        const classesList = [];
        querySnapshot.forEach(documentSnapshot => {
          classesList.push({ ...documentSnapshot.data(), id: documentSnapshot.id });
        });
        setClasses(classesList);
        setLoading(false);
      }, error => {
        console.error("Error fetching classes for admin: ", error);
        setLoading(false);
      });

    return () => subscriber();
  }, []);

  const handleDelete = (classId, className) => {
    Alert.alert(
      "Confirmar Eliminación",
      `¿Estás seguro de que quieres eliminar la clase "${className}"? Esto no se puede deshacer.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await firestore().collection('classes').doc(classId).delete();
              Alert.alert('¡Eliminada!', 'La clase ha sido eliminada.');
              // La lista se actualizará sola gracias a onSnapshot
            } catch (error) {
              console.error("Error deleting class: ", error);
              Alert.alert('Error', 'No se pudo eliminar la clase.');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    // Toda la tarjeta es presionable para ver asistentes
    <TouchableOpacity 
      style={styles.classItem}
      onPress={() => navigation.navigate('ClassAttendees', { classId: item.id, className: item.name })}
      activeOpacity={0.8} // Reduce el efecto de opacidad para que se sienta más como una tarjeta
    >
      <View style={styles.classInfo}>
        <Text style={styles.className}>{item.name}</Text>
        <Text style={styles.classDetails}>Instructor: {item.instructor}</Text>
        <Text style={styles.classDetails}>
          {format(item.startTime.toDate(), "EEEE, d MMM 'a las' p", { locale: es })}
        </Text>
        <Text style={styles.classDetails}>Cupos: {item.attendeeCount} / {item.capacity}</Text>
      </View>
      {/* Contenedor para los botones de acción */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity onPress={() => navigation.navigate('EditClass', { classId: item.id })}>
          <Ionicons name="pencil-outline" size={24} color="#3498db" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={{ marginLeft: 20 }}>
          <Ionicons name="trash-outline" size={24} color="#c0392b" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Gestionar Clases</Text>
        <FlatList
          data={classes}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay clases creadas.</Text>}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      </View>
      {/* Botón Flotante para Añadir Nueva Clase */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('EditClass', { classId: null })}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
      {/* --- FOOTER FIJO CON BOTÓN DE VOLVER --- */}
      <View style={styles.footer}>
          <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
            <Text style={styles.footerButtonText}>Volver al Panel</Text>
          </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  content: { flex: 1 },
  loader: { flex: 1, justifyContent: 'center' },
  header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  classItem: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  classInfo: { flex: 1 },
  className: { fontSize: 18, fontWeight: 'bold', color: '#0A2540' },
  classDetails: { fontSize: 14, color: '#555', marginTop: 4 },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
  },
  emptyText: { textAlign: 'center', color: '#555', marginTop: 50, fontSize: 16 },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0A2540',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  fab: { position: 'absolute', bottom: 90, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#0A2540', justifyContent: 'center', alignItems: 'center', elevation: 8 },
  footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
  footerButton: { backgroundColor: '#555', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ManageClassesScreen;



