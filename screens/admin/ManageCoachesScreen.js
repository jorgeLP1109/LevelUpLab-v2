import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator, Alert, Image } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ManageCoachesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [coaches, setCoaches] = useState([]);

  useEffect(() => {
    const subscriber = firestore().collection('coaches').onSnapshot(querySnapshot => {
      const coachesList = [];
      querySnapshot.forEach(doc => {
        coachesList.push({ ...doc.data(), id: doc.id });
      });
      setCoaches(coachesList);
      setLoading(false);
    });
    return () => subscriber();
  }, []);

  const handleDelete = (coachId, coachName) => {
    Alert.alert("Eliminar Entrenador", `¿Seguro que quieres eliminar a ${coachName}?`,
      [ { text: "Cancelar" },
        { text: "Sí, Eliminar", style: "destructive",
          onPress: () => firestore().collection('coaches').doc(coachId).delete()
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <Image source={{ uri: item.photoUrl || 'https://via.placeholder.com/150' }} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemSubtitle}>{item.specialty}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => navigation.navigate('EditCoach', { coachId: item.id })}>
          <Ionicons name="pencil" size={24} color="#0A2540" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={{ marginLeft: 20 }}>
          <Ionicons name="trash" size={24} color="#c0392b" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Gestionar Entrenadores</Text>
        {loading ? <ActivityIndicator size="large" color="#0A2540"/> : 
          <FlatList data={coaches} renderItem={renderItem} keyExtractor={item => item.id} ListEmptyComponent={<Text style={styles.emptyText}>No hay entrenadores creados.</Text>}/>
        }
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Volver al Panel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('EditCoach', { coachId: null })}>
          <Ionicons name="add" size={32} color="#0A2540" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20 },
    itemContainer: { flexDirection: 'row', backgroundColor: 'white', padding: 15, marginVertical: 8, marginHorizontal: 15, borderRadius: 10, elevation: 2, alignItems: 'center' },
    itemImage: { width: 50, height: 50, borderRadius: 25, marginRight: 15 },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 16, fontWeight: 'bold', color: '#0A2540' },
    itemSubtitle: { fontSize: 14, color: '#555' },
    actions: { flexDirection: 'row' },
    footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, flex: 1 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
    fab: { backgroundColor: '#FFD700', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5, marginLeft: 15 },
    emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#888' },
});

export default ManageCoachesScreen;