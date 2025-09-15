import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ManagePlansScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);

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
      }, error => {
        console.error("Error fetching membership plans: ", error);
        Alert.alert("Error", "No se pudieron cargar los planes de membresía.");
        setLoading(false);
      });
      
    return () => subscriber();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.planItem} onPress={() => navigation.navigate('EditPlan', { planId: item.id })}>
      <View style={styles.planInfo}>
        <Text style={styles.planName}>{item.name}</Text>
        <Text style={styles.planDetails}>Tipo: {item.type} | Periodo: {item.period}</Text>
        <Text style={styles.planDescription}>{item.description}</Text>
      </View>
      <View style={styles.priceContainer}>
        <Text style={styles.planPrice}>${item.price.toFixed(2)}</Text>
        <Ionicons name="chevron-forward" size={24} color="#ccc" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* --- Contenido Principal --- */}
      <View style={styles.content}>
        <Text style={styles.header}>Gestionar Planes</Text>
        <FlatList
            data={plans}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            ListEmptyComponent={<Text style={styles.emptyText}>No hay planes de membresía creados. Presiona '+' para añadir uno.</Text>}
            contentContainerStyle={{ paddingBottom: 100 }} // Espacio para FAB y Footer
        />
      </View>

      {/* --- Botón Flotante para Añadir --- */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('EditPlan', { planId: null })}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      {/* --- Footer Fijo con Botón de Volver --- */}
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
    header: { 
        fontSize: 28, 
        fontWeight: 'bold', 
        color: '#0A2540', 
        textAlign: 'center', 
        padding: 20, 
        backgroundColor: 'white', 
        borderBottomWidth: 1, 
        borderBottomColor: '#ddd' 
    },
    planItem: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 20,
        marginVertical: 8,
        marginHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
    planInfo: { 
        flex: 1,
    },
    planName: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: '#0A2540' 
    },
    planDetails: { 
        fontSize: 14, 
        color: '#555', 
        marginTop: 5,
        textTransform: 'capitalize',
    },
    planDescription: {
        fontSize: 14,
        color: '#777',
        marginTop: 8,
        fontStyle: 'italic',
    },
    priceContainer: {
        alignItems: 'flex-end',
    },
    planPrice: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#27ae60',
        marginBottom: 10,
    },
    emptyText: { 
        textAlign: 'center', 
        color: '#555', 
        marginTop: 50, 
        fontSize: 16 
    },
    fab: { 
        position: 'absolute', 
        bottom: 90, 
        right: 20, 
        width: 60, 
        height: 60, 
        borderRadius: 30, 
        backgroundColor: '#0A2540', 
        justifyContent: 'center', 
        alignItems: 'center', 
        elevation: 8, 
        zIndex: 10 
    },
    footer: { 
        padding: 15, 
        backgroundColor: '#f0f2f5', 
        borderTopWidth: 1, 
        borderTopColor: '#ddd' 
    },
    footerButton: { 
        backgroundColor: '#555', 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: 15, 
        borderRadius: 10 
    },
    footerButtonText: { 
        color: 'white', 
        fontSize: 16, 
        fontWeight: 'bold', 
        marginLeft: 10 
    },
});

export default ManagePlansScreen;