import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { safeFormatDate } from '../utils/date-utils';

const MembershipScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [membershipData, setMembershipData] = useState(null);
  const currentUser = auth().currentUser;

  useEffect(() => {
    if (!currentUser) {
        setLoading(false);
        return;
    };
    
    const subscriber = firestore()
      .collection('users')
      .doc(currentUser.uid)
      .onSnapshot(documentSnapshot => {
        // --- LÍNEA CORREGIDA ---
        const data = documentSnapshot.data(); // Primero guardamos los datos en una variable
        if (documentSnapshot.exists && data && data.membership) {
          setMembershipData(data.membership);
        } else {
          // Si el usuario no tiene membresía, nos aseguramos de que el estado sea null
          setMembershipData(null); 
        }
        setLoading(false);
      });
      
    return () => subscriber();
  }, [currentUser]);

  const renderMembershipDetails = () => {
    if (!membershipData) {
      return (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sin Membresía</Text>
          <Text style={styles.cardText}>No tienes una membresía activa. ¡Explora nuestros planes!</Text>
          {/* --- BOTÓN ACTUALIZADO --- */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('ViewPlans')}
          >
            <Text style={styles.actionButtonText}>Ver Planes</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{membershipData.planName}</Text>
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: 'lightgreen' }]} />
          <Text style={styles.statusText}>Activa</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Válida hasta:</Text>
          <Text style={styles.detailValue}>
            {safeFormatDate(membershipData.endDate, "d 'de' MMMM, yyyy", 'Fecha no disponible')}
          </Text>
        </View>

        <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#c0392b', marginTop: 20 }]}>
          <Text style={[styles.actionButtonText, {color: 'white'}]}>Cancelar Renovación</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* --- Contenedor para el contenido principal, flexible para crecer --- */}
      <View style={styles.content}>
        <Text style={styles.header}>Mi Membresía</Text>
        {loading ? <ActivityIndicator size="large" color="#FFD700" /> : renderMembershipDetails()}
      </View>

      {/* --- Footer fijo en la parte inferior --- */}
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
    container: { 
        flex: 1, 
        backgroundColor: '#0A2540' 
    },
    content: {
        flex: 1, // Permite que esta vista ocupe todo el espacio disponible
    },
    header: { 
        fontSize: 28, 
        fontWeight: 'bold', 
        color: 'white', 
        textAlign: 'center', 
        padding: 20 
    },
    card: { 
        backgroundColor: '#1E3A5F', 
        borderRadius: 10, 
        padding: 25, 
        margin: 20 
    },
    cardTitle: { 
        color: 'white', 
        fontSize: 22, 
        fontWeight: 'bold', 
        marginBottom: 15 
    },
    cardText: { 
        color: '#ccc', 
        fontSize: 16, 
        lineHeight: 22, 
        marginBottom: 20 
    },
    statusContainer: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        marginBottom: 25 
    },
    statusDot: { 
        width: 10, 
        height: 10, 
        borderRadius: 5, 
        marginRight: 10 
    },
    statusText: { 
        color: 'lightgreen', 
        fontSize: 16, 
        fontWeight: 'bold' 
    },
    detailRow: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 15,
        borderTopWidth: 1,
        borderTopColor: '#0A2540',
        paddingTop: 15,
    },
    detailLabel: { 
        color: '#ccc', 
        fontSize: 16 
    },
    detailValue: { 
        color: 'white', 
        fontSize: 16, 
        fontWeight: 'bold' 
    },
    actionButton: { 
        backgroundColor: '#FFD700', 
        padding: 15, 
        borderRadius: 8, 
        alignItems: 'center', 
        marginTop: 10 
    },
    actionButtonText: { 
        color: '#0A2540', 
        fontSize: 16, 
        fontWeight: 'bold' 
    },
    footer: {
        padding: 15,
        backgroundColor: '#0A2540',
        borderTopWidth: 1,
        borderTopColor: '#1E3A5F',
    },
    footerButton: {
        backgroundColor: '#1E3A5F',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 10,
    },
    footerButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    }
});

export default MembershipScreen;