import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const CoachesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [coaches, setCoaches] = useState([]);

  useEffect(() => {
    const subscriber = firestore()
      .collection('coaches')
      .onSnapshot(querySnapshot => {
        const coachesList = [];
        querySnapshot.forEach(documentSnapshot => {
          coachesList.push({
            ...documentSnapshot.data(),
            id: documentSnapshot.id,
          });
        });
        setCoaches(coachesList);
        setLoading(false);
      });

    return () => subscriber();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.coachCard} 
      onPress={() => navigation.navigate('CoachDetail', { coachId: item.id })}
    >
      <Image source={{ uri: item.photoUrl }} style={styles.coachImage} />
      <Text style={styles.coachName}>{item.name}</Text>
      <Text style={styles.coachSpecialty}>{item.specialty}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Entrenadores</Text>
        <FlatList
          data={coaches}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay entrenadores disponibles.</Text>}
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
  row: { flex: 1, justifyContent: "space-around" },
  coachCard: { backgroundColor: '#1E3A5F', borderRadius: 10, width: '45%', marginVertical: 10, padding: 15, alignItems: 'center' },
  coachImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 12, borderWidth: 2, borderColor: '#FFD700' },
  coachName: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  coachSpecialty: { color: '#FFD700', fontSize: 14, marginTop: 4 },
  emptyText: { textAlign: 'center', color: 'white', marginTop: 50, fontSize: 16 },
  footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
  footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default CoachesScreen;