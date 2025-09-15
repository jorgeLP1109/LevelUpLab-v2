import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const AdminUserDetailScreen = ({ route, navigation }) => {
  const { userId } = route.params;
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const subscriber = firestore()
      .collection('users')
      .doc(userId)
      .onSnapshot(doc => {
        if (doc.exists) {
          setUserData({ ...doc.data(), id: doc.id });
        } else {
          Alert.alert("Error", "Este usuario no fue encontrado.");
          navigation.goBack();
        }
        setLoading(false);
      });
    return () => subscriber();
  }, [userId]);

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }
  if (!userData) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{userData.fullName}</Text>
        <ScrollView>
          <View style={styles.profileHeader}>
            {userData.photoPath ? (
              <Image 
                source={{ uri: `file://${userData.photoPath}` }}
                style={styles.profileImage} 
              />
            ) : (
              <View style={styles.placeholderContainer}>
                <Ionicons name="person" size={50} color="#8898AA" />
              </View>
            )}
            <Text style={styles.userEmail}>{userData.email}</Text>
            <Text style={styles.userRole}>{userData.role || 'customer'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Membresía</Text>
            {userData.membership ? (
              <>
                <Text style={styles.infoText}>Plan: {userData.membership.planName}</Text>
                <Text style={styles.infoText}>Vence: {format(userData.membership.endDate.toDate(), "dd/MM/yyyy", { locale: es })}</Text>
              </>
            ) : (
              <Text style={styles.infoText}>Sin membresía activa.</Text>
            )}
            {/* Futuro botón para asignar membresía */}
          </View>

          <View style={styles.section}>
            {/* --- CABECERA DE SECCIÓN CON BOTÓN --- */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Datos y Progreso</Text>
              <TouchableOpacity onPress={() => navigation.navigate('AdminEditUserProfile', { userId: userData.id })}>
                <Ionicons name="pencil" size={24} color="#0A2540" />
              </TouchableOpacity>
            </View>
            <Text style={styles.infoText}>Altura: {userData.height ? `${userData.height} cm` : 'No especificado'}</Text>
            {/* Aquí iría la lista de entradas de progreso */}
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Volver a la Lista</Text>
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
    profileHeader: { alignItems: 'center', paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#ddd', marginHorizontal: 20 },
    profileImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 15, backgroundColor: '#ccc' },
    placeholderContainer: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#1E3A5F', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    userEmail: { fontSize: 16, color: '#555' },
    userRole: { fontSize: 14, color: 'white', backgroundColor: '#0A2540', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5, marginTop: 8, overflow: 'hidden', textTransform: 'uppercase' },
    section: { backgroundColor: 'white', padding: 20, marginHorizontal: 15, marginVertical: 10, borderRadius: 10, elevation: 2 },
    sectionHeader: { // --- NUEVO ESTILO AÑADIDO ---
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    sectionTitle: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: '#0A2540'
        // Se elimina marginBottom para que se alinee con el ícono
    },
    infoText: { fontSize: 16, color: '#333', marginBottom: 5 },
    footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default AdminUserDetailScreen;