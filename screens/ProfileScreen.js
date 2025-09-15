import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, 
  Alert, ActivityIndicator, Image, ScrollView 
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ProfileScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [lastProgress, setLastProgress] = useState(null);
  const currentUser = auth().currentUser;

  useEffect(() => {
    if (!currentUser) { setLoading(false); return; }
    const userRef = firestore().collection('users').doc(currentUser.uid);
    const userSubscriber = userRef.onSnapshot(doc => {
      if (doc.exists) {
        setUserData(doc.data());
      } else {
        // Si no existe el documento, creamos datos básicos
        console.log('ProfileScreen: User document does not exist, creating basic data');
        setUserData({
          fullName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Usuario',
          email: currentUser.email,
          role: 'customer'
        });
      }
    });
    const progressSubscriber = userRef.collection('progressEntries').orderBy('date', 'desc').limit(1).onSnapshot(snapshot => {
      if (!snapshot.empty) { setLastProgress(snapshot.docs[0].data()); }
      setLoading(false);
    });
    return () => { userSubscriber(); progressSubscriber(); };
  }, [currentUser]);

  const calculateMetrics = () => {
    let age = 'N/A';
    if (userData?.birthDate) {
      try {
        const birthDateObj = userData.birthDate.toDate ? userData.birthDate.toDate() : new Date(userData.birthDate);
        age = new Date().getFullYear() - birthDateObj.getFullYear();
      } catch (error) {
        console.log('Error calculating age:', error);
        age = 'N/A';
      }
    }
    
    const weight = lastProgress?.weight || 'N/A';
    const height = userData?.height;
    let bmi = 'N/A';
    if (weight !== 'N/A' && height) {
      const heightInMeters = height / 100;
      bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
    }
    return { age, weight, height: height || 'N/A', bmi, bodyFat: lastProgress?.bodyFat || 'N/A' };
  };
  
  const metrics = calculateMetrics();

  const handleLogout = () => {
    auth().signOut().catch(error => { console.error(error); Alert.alert('Error', 'No se pudo cerrar la sesión.'); });
  };

  // --- NUEVA FUNCIÓN PARA BORRAR LAS NOTAS ---
  const handleClearNotes = () => {
    Alert.alert(
      "Borrar Notas",
      "¿Estás seguro de que quieres eliminar las notas del entrenador?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, Borrar",
          style: "destructive",
          onPress: () => {
            firestore().collection('users').doc(currentUser.uid).update({
              coachNotes: firestore().FieldValue.delete()
            }).catch(error => {
              console.error("Error clearing notes: ", error);
              Alert.alert("Error", "No se pudieron borrar las notas.");
            });
          }
        }
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.profileHeader}>
          {userData?.photoPath ? (
            <Image 
              source={{ uri: `file://${userData.photoPath}` }}
              style={styles.profileImage} 
            />
          ) : (
            <View style={styles.placeholderContainer}>
              <Ionicons name="person" size={50} color="#8898AA" />
            </View>
          )}
          <Text style={styles.profileName}>{userData?.fullName || 'Usuario'}</Text>
          <Text style={styles.profileEmail}>{currentUser?.email}</Text>
        </View>

        <Text style={styles.sectionTitle}>Mi Progreso</Text>
        <View style={styles.metricsContainer}>
          <View style={styles.metricItem}><Text style={styles.metricValue}>{metrics.age}</Text><Text style={styles.metricLabel}>Años</Text></View>
          <View style={styles.metricItem}><Text style={styles.metricValue}>{metrics.weight}</Text><Text style={styles.metricLabel}>kg</Text></View>
          <View style={styles.metricItem}><Text style={styles.metricValue}>{metrics.bmi}</Text><Text style={styles.metricLabel}>IMC</Text></View>
          <View style={styles.metricItem}><Text style={styles.metricValue}>{metrics.bodyFat}%</Text><Text style={styles.metricLabel}>Grasa</Text></View>
        </View>

        {userData?.coachNotes && (
          <View style={styles.notesContainer}>
            {/* --- CABECERA DE NOTAS CON BOTÓN DE BORRAR --- */}
            <View style={styles.notesHeader}>
              <Text style={styles.sectionTitle}><Ionicons name="clipboard-outline" size={20} color="#FFD700" /> Notas del Entrenador</Text>
              <TouchableOpacity onPress={handleClearNotes}>
                <Ionicons name="trash-bin-outline" size={24} color="#c0392b" />
              </TouchableOpacity>
            </View>
            <Text style={styles.notesText}>{userData.coachNotes}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Mi Cuenta</Text>
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('EditProfile')}>
            <Ionicons name="pencil-outline" style={styles.menuIcon} />
            <Text style={styles.menuText}>Editar Perfil y Progreso</Text>
            <Ionicons name="chevron-forward-outline" style={styles.menuArrow} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('ManageChildren')}>
            <Ionicons name="people-outline" style={styles.menuIcon} />
            <Text style={styles.menuText}>Hijos Enlazados</Text>
            <Ionicons name="chevron-forward-outline" style={styles.menuArrow} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Progress')}>
            <Ionicons name="stats-chart-outline" style={styles.menuIcon} />
            <Text style={styles.menuText}>Ver Gráficos de Progreso</Text>
            <Ionicons name="chevron-forward-outline" style={styles.menuArrow} />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="white" style={{ marginRight: 10 }} />
          <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A2540' },
    loader: { flex: 1, justifyContent: 'center', backgroundColor: '#0A2540' },
    profileHeader: { alignItems: 'center', paddingVertical: 20 },
    profileImage: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#FFD700', marginBottom: 15 },
    placeholderContainer: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#1E3A5F', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FFD700', marginBottom: 15 },
    profileName: { fontSize: 24, fontWeight: 'bold', color: 'white' },
    profileEmail: { fontSize: 16, color: '#ccc', marginTop: 4 },
    sectionTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
    metricsContainer: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#1E3A5F', borderRadius: 10, padding: 15, marginHorizontal: 20, marginTop: 10 },
    metricItem: { alignItems: 'center' },
    metricValue: { color: 'white', fontSize: 22, fontWeight: 'bold' },
    metricLabel: { color: '#FFD700', fontSize: 12, marginTop: 4, textTransform: 'uppercase' },
    notesContainer: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 15, marginHorizontal: 20, marginTop: 20 },
    notesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    notesText: { color: '#ccc', fontSize: 14, fontStyle: 'italic', lineHeight: 20 },
    menuContainer: { marginHorizontal: 20, backgroundColor: '#1E3A5F', borderRadius: 10, overflow: 'hidden', marginTop: 10 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 20, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#0A2540' },
    menuIcon: { fontSize: 24, color: '#FFD700' },
    menuText: { fontSize: 16, color: 'white', marginLeft: 20, flex: 1 },
    menuArrow: { fontSize: 24, color: '#ccc' },
    logoutButton: { flexDirection: 'row', alignSelf: 'center', marginTop: 30, marginBottom: 40, paddingHorizontal: 30, paddingVertical: 12, backgroundColor: '#c0392b', borderRadius: 8, alignItems: 'center' },
    logoutButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});

export default ProfileScreen;