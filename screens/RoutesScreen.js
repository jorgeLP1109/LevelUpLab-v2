import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, FlatList, 
  TouchableOpacity, Alert, Switch, Modal, TextInput, KeyboardAvoidingView, Platform
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const RoutesScreen = ({ navigation }) => {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedChild, setSelectedChild] = useState(null);
  const [address, setAddress] = useState('');
  const [pickupTime, setPickupTime] = useState('');

  const currentUser = auth().currentUser;

  useEffect(() => {
    if (!currentUser) return;
    const subscriber = firestore().collection('users').doc(currentUser.uid).collection('children').onSnapshot(querySnapshot => {
      const childrenList = [];
      querySnapshot.forEach(doc => {
        childrenList.push({ ...doc.data(), id: doc.id });
      });
      setChildren(childrenList);
      setLoading(false);
    });
    return () => subscriber();
  }, [currentUser]);

  // --- FUNCIÓN handleToggleService COMPLETA Y CORREGIDA ---
  const handleToggleService = (childId, currentValue) => {
    const hasService = !currentValue;

    // 1. Actualización optimista de la UI
    setChildren(prevChildren => 
      prevChildren.map(child => 
        child.id === childId 
          ? { ...child, transport: { ...child.transport, hasService: hasService } } 
          : child
      )
    );

    // 2. Actualización en Firebase en segundo plano
    firestore()
      .collection('users')
      .doc(currentUser.uid)
      .collection('children')
      .doc(childId)
      .set({
        transport: { 
          hasService: hasService 
        }
      }, { merge: true }) // .set con merge crea el objeto 'transport' si no existe
      .catch(error => {
        // 3. Reversión en caso de error
        console.error("Error toggling service:", error);
        Alert.alert('Error', 'No se pudo actualizar el servicio. Inténtalo de nuevo.');
        setChildren(prevChildren => 
          prevChildren.map(child => 
            child.id === childId 
              ? { ...child, transport: { ...child.transport, hasService: currentValue } }
              : child
          )
        );
      });
  };

  const openEditModal = (child) => {
    setSelectedChild(child);
    setAddress(child.transport?.address || '');
    setPickupTime(child.transport?.pickupTime || '');
    setModalVisible(true);
  };

  const handleSaveChanges = async () => {
    if (!selectedChild) return;
    try {
      // Usamos .set con merge para crear el objeto 'transport' si no existe
      await firestore().collection('users').doc(currentUser.uid).collection('children').doc(selectedChild.id).set({
        transport: {
          address: address.trim(),
          pickupTime: pickupTime.trim(),
        }
      }, { mergeFields: ['transport.address', 'transport.pickupTime'] }); // mergeFields asegura que no borremos 'hasService'
      
      Alert.alert('Éxito', 'Los detalles de la ruta han sido actualizados.');
      setModalVisible(false);
    } catch (error) {
      console.error("Error updating route details:", error);
      Alert.alert('Error', 'No se pudieron guardar los cambios.');
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.childCard} onPress={() => openEditModal(item)}>
      <View style={styles.cardHeader}>
        <Text style={styles.childName}>{item.name}</Text>
        <Ionicons name="create-outline" size={24} color="#FFD700" />
      </View>
      <View style={styles.switchContainer}>
        <Text style={styles.serviceLabel}>Servicio de Ruta Activo</Text>
        <Switch value={item.transport?.hasService || false} onValueChange={() => handleToggleService(item.id, item.transport?.hasService)} trackColor={{ false: "#767577", true: "#FFD700" }}/>
      </View>
      <Text style={styles.childInfo}>Dirección: {item.transport?.address || 'Toca para editar'}</Text>
      <Text style={styles.childInfo}>Hora Recogida: {item.transport?.pickupTime || 'Toca para editar'}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.header}>Gestionar Rutas</Text>
            <FlatList
                data={children}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                ListEmptyComponent={<Text style={styles.emptyText}>Añade un hijo en tu perfil para gestionar su ruta.</Text>}
            />
        </View>
        <View style={styles.footer}>
            <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
                <Text style={styles.footerButtonText}>Volver al Perfil</Text>
            </TouchableOpacity>
        </View>

        <Modal
            animationType="slide"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContainer}>
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Editar Ruta para {selectedChild?.name}</Text>
                <TextInput style={styles.input} placeholder="Dirección de Recogida" placeholderTextColor="#8898AA" value={address} onChangeText={setAddress}/>
                <TextInput style={styles.input} placeholder="Hora de Recogida (ej. 4:30 PM)" placeholderTextColor="#8898AA" value={pickupTime} onChangeText={setPickupTime}/>
                <TouchableOpacity style={styles.saveButton} onPress={handleSaveChanges}>
                    <Text style={styles.saveButtonText}>Guardar Cambios</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                    <Text style={styles.closeButtonText}>Cancelar</Text>
                </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A2540' },
    content: { flex: 1 },
    header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
    childCard: { backgroundColor: '#1E3A5F', borderRadius: 10, padding: 20, marginHorizontal: 20, marginVertical: 10 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    childName: { color: 'white', fontSize: 20, fontWeight: 'bold' },
    switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#0A2540' },
    serviceLabel: { color: 'white', fontSize: 16 },
    childInfo: { color: '#ccc', fontSize: 14, marginTop: 5 },
    emptyText: { color: 'white', textAlign: 'center', marginTop: 50, fontSize: 16, paddingHorizontal: 20 },
    footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)' },
    modalContent: { width: '90%', backgroundColor: '#1E3A5F', borderRadius: 10, padding: 20 },
    modalTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    input: { backgroundColor: '#0A2540', color: 'white', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 15 },
    saveButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 8, alignItems: 'center' },
    saveButtonText: { color: '#0A2540', fontSize: 16, fontWeight: 'bold' },
    closeButton: { marginTop: 10, padding: 10 },
    closeButtonText: { color: 'white', fontSize: 16, textAlign: 'center' }
});

export default RoutesScreen;