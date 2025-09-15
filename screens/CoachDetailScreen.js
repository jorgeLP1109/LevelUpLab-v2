import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const CoachDetailScreen = ({ route, navigation }) => {
  const { coachId } = route.params;
  const [loading, setLoading] = useState(true);
  const [coachData, setCoachData] = useState(null);

  useEffect(() => {
    const subscriber = firestore()
      .collection('coaches')
      .doc(coachId)
      .onSnapshot(documentSnapshot => {
        if (documentSnapshot.exists) {
          setCoachData(documentSnapshot.data());
        } else {
          Alert.alert('Error', 'No se encontró al entrenador.');
          navigation.goBack();
        }
        setLoading(false);
      }, error => {
        console.error("Error fetching coach details: ", error);
        setLoading(false);
      });

    return () => subscriber();
  }, [coachId]);

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  if (!coachData) {
    // Si el entrenador fue eliminado, la navegación ya nos devolvió
    return null; 
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Image source={{ uri: coachData.photoUrl }} style={styles.coachImage} />
          <Text style={styles.coachName}>{coachData.name}</Text>
          <Text style={styles.coachSpecialty}>{coachData.specialty}</Text>
          <View style={styles.bioContainer}>
            <Text style={styles.bioTitle}>Sobre mí</Text>
            <Text style={styles.bioText}>{coachData.bio}</Text>
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
          <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
            <Text style={styles.footerButtonText}>Volver a Entrenadores</Text>
          </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A2540' },
  content: { flex: 1 },
  loader: { flex: 1, justifyContent: 'center', backgroundColor: '#0A2540' },
  scrollContainer: { alignItems: 'center', padding: 20 },
  coachImage: { width: 150, height: 150, borderRadius: 75, borderWidth: 3, borderColor: '#FFD700', marginTop: 20, marginBottom: 20 },
  coachName: { fontSize: 28, fontWeight: 'bold', color: 'white' },
  coachSpecialty: { fontSize: 18, color: '#FFD700', marginTop: 4, marginBottom: 30 },
  bioContainer: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 20, width: '100%' },
  bioTitle: { fontSize: 20, fontWeight: 'bold', color: 'white', marginBottom: 10 },
  bioText: { fontSize: 16, color: '#ccc', lineHeight: 24 },
  footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
  footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default CoachDetailScreen;