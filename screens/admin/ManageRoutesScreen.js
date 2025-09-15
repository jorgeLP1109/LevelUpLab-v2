import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ManageRoutesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [routes, setRoutes] = useState([]);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const routesList = [];
        const usersSnapshot = await firestore().collection('users').get();

        for (const userDoc of usersSnapshot.docs) {
          const childrenSnapshot = await userDoc.ref.collection('children')
            .where('transport.hasService', '==', true)
            .get();
            
          childrenSnapshot.forEach(childDoc => {
            routesList.push({
              id: childDoc.id,
              childName: childDoc.data().name,
              parentName: userDoc.data().fullName,
              ...childDoc.data().transport,
            });
          });
        }
        setRoutes(routesList);
      } catch (error) {
        console.error("Error fetching routes: ", error);
        Alert.alert("Error", "No se pudieron cargar las rutas activas.");
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <View style={styles.routeItem}>
      <View style={styles.itemHeader}>
        <Ionicons name="bus" size={24} color="#0A2540" />
        <Text style={styles.childName}>{item.childName}</Text>
      </View>
      <View style={styles.itemBody}>
        <Text style={styles.parentInfo}>Tutor: {item.parentName}</Text>
        <Text style={styles.routeInfo}>Dirección: {item.address || 'No especificada'}</Text>
        <Text style={styles.routeInfo}>Hora: {item.pickupTime || 'No especificada'}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Rutas de Transporte Activas</Text>
        <FlatList
            data={routes}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            ListEmptyComponent={<Text style={styles.emptyText}>No hay servicios de ruta activos.</Text>}
            contentContainerStyle={{ padding: 10 }}
        />
      </View>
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
    routeItem: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        marginVertical: 8,
        marginHorizontal: 5,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 2,
    },
    itemHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 10,
        marginBottom: 10,
    },
    childName: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: '#0A2540',
        marginLeft: 10,
    },
    itemBody: {
        paddingLeft: 5, // Alinear con el texto del header
    },
    parentInfo: { 
        fontSize: 16, 
        color: '#333', 
        marginBottom: 8 
    },
    routeInfo: { 
        fontSize: 14, 
        color: '#555',
        marginBottom: 4,
    },
    emptyText: { 
        textAlign: 'center', 
        color: '#555', 
        marginTop: 50, 
        fontSize: 16 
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

export default ManageRoutesScreen;