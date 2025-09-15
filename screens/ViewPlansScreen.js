import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { add } from 'date-fns';

const ViewPlansScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const currentUser = auth().currentUser;

  useEffect(() => {
    const subscriber = firestore()
      .collection('membershipPlans')
      .orderBy('price', 'asc')
      .onSnapshot(querySnapshot => {
        const plansList = [];
        if (querySnapshot) {
          querySnapshot.forEach(doc => {
            plansList.push({ ...doc.data(), id: doc.id });
          });
        }
        setPlans(plansList);
        setLoading(false);
      });
    return () => subscriber();
  }, []);

  const handleSelectPlan = (plan) => {
    if (!currentUser) return;

    Alert.alert(
      `Confirmar Suscripción`,
      `¿Estás seguro de que quieres suscribirte al plan "${plan.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sí, Suscribirme", 
          onPress: async () => {
            try {
              const startDate = new Date();
              const endDate = add(startDate, { days: plan.durationDays });

              // --- LÍNEA CORREGIDA ---
              // Usamos .set con merge para crear el documento si no existe, o actualizarlo si ya existe.
              await firestore().collection('users').doc(currentUser.uid).set({
                membership: {
                  planId: plan.id,
                  planName: plan.name,
                  status: 'active',
                  startDate: firestore().Timestamp.fromDate(startDate),
                  endDate: firestore().Timestamp.fromDate(endDate),
                }
              }, { merge: true }); // <-- La opción clave
              
              Alert.alert("¡Felicidades!", "Tu suscripción está activa.");
              navigation.goBack();
            } catch (error) {
              console.error("Error subscribing to plan: ", error);
              Alert.alert("Error", "No se pudo procesar tu suscripción.");
            }
          } 
        }
      ]
    );
  };


  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <View style={styles.planCard}>
      <Text style={styles.planName}>{item.name}</Text>
      <Text style={styles.planPrice}>${item.price.toFixed(2)} <Text style={styles.planPeriod}>/ {item.period}</Text></Text>
      <Text style={styles.planDescription}>{item.description}</Text>
      <TouchableOpacity style={styles.selectButton} onPress={() => handleSelectPlan(item)}>
        <Text style={styles.selectButtonText}>Seleccionar Plan</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Planes Disponibles</Text>
        <FlatList
          data={plans}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay planes disponibles en este momento.</Text>}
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
    loader: { flex: 1, justifyContent: 'center' },
    header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
    planCard: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 20, marginHorizontal: 20, marginVertical: 10 },
    planName: { color: 'white', fontSize: 22, fontWeight: 'bold' },
    planPrice: { color: '#FFD700', fontSize: 28, fontWeight: 'bold', marginVertical: 10 },
    planPeriod: { fontSize: 16, color: '#ccc', fontWeight: 'normal' },
    planDescription: { color: '#ccc', fontSize: 14, lineHeight: 20, marginBottom: 20 },
    selectButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 8, alignItems: 'center' },
    selectButtonText: { color: '#0A2540', fontSize: 16, fontWeight: 'bold' },
    emptyText: { color: 'white', textAlign: 'center', marginTop: 50, fontSize: 16 },
    footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ViewPlansScreen;