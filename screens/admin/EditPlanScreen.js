import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TextInput, 
  TouchableOpacity, Alert, ScrollView, ActivityIndicator, Platform 
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const EditPlanScreen = ({ route, navigation }) => {
  const { planId } = route.params;
  const isEditing = !!planId;

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  
  const [plan, setPlan] = useState({
    name: '',
    type: '',
    period: '',
    price: '',
    durationDays: '',
    description: '',
  });

  useEffect(() => {
    if (isEditing) {
      const subscriber = firestore().collection('membershipPlans').doc(planId).onSnapshot(doc => {
        if (doc.exists) {
          const data = doc.data();
          setPlan({
            name: data.name || '',
            type: data.type || '',
            period: data.period || '',
            price: data.price?.toString() || '',
            durationDays: data.durationDays?.toString() || '',
            description: data.description || '',
          });
        }
        setLoading(false);
      });
      return () => subscriber();
    }
  }, [planId]);

  const handleInputChange = (field, value) => {
    setPlan(prevState => ({ ...prevState, [field]: value }));
  };

  const handleSave = async () => {
    if (!plan.name || !plan.price || !plan.durationDays || !plan.type || !plan.period) {
      Alert.alert('Campos Requeridos', 'Todos los campos excepto la descripción son obligatorios.');
      return;
    }
    setSaving(true);
    
    const dataToSave = {
      name: plan.name.trim(),
      type: plan.type.trim(),
      period: plan.period.trim(),
      price: parseFloat(plan.price),
      durationDays: parseInt(plan.durationDays, 10),
      description: plan.description.trim(),
    };

    try {
      if (isEditing) {
        await firestore().collection('membershipPlans').doc(planId).update(dataToSave);
      } else {
        await firestore().collection('membershipPlans').add(dataToSave);
      }
      Alert.alert('¡Éxito!', `Plan ${isEditing ? 'actualizado' : 'creado'} correctamente.`);
      navigation.goBack();
    } catch (error) {
      console.error("Error saving plan: ", error);
      Alert.alert('Error', 'No se pudo guardar el plan.');
    } finally {
      setSaving(false);
    }
  };
  
  const handleDelete = () => {
    Alert.alert(
      "Eliminar Plan",
      "¿Estás seguro de que quieres eliminar este plan? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await firestore().collection('membershipPlans').doc(planId).delete();
              Alert.alert('¡Eliminado!', 'El plan ha sido eliminado.');
              navigation.goBack();
            } catch (error) {
              console.error("Error deleting plan: ", error);
              Alert.alert('Error', 'No se pudo eliminar el plan.');
            }
          }
        }
      ]
    );
  };


  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>{isEditing ? 'Editar Plan' : 'Añadir Plan'}</Text>
        <ScrollView>
          <View style={styles.form}>
            <TextInput style={styles.input} placeholder="Nombre del Plan (ej. Premium Mensual)" value={plan.name} onChangeText={v => handleInputChange('name', v)} placeholderTextColor="#8898AA" />
            <TextInput style={styles.input} placeholder="Tipo (ej. Individual, Familiar)" value={plan.type} onChangeText={v => handleInputChange('type', v)} placeholderTextColor="#8898AA" />
            <TextInput style={styles.input} placeholder="Periodo (ej. Mensual, Anual)" value={plan.period} onChangeText={v => handleInputChange('period', v)} placeholderTextColor="#8898AA" />
            <TextInput style={styles.input} placeholder="Precio (ej. 29.99)" value={plan.price} onChangeText={v => handleInputChange('price', v)} keyboardType="numeric" placeholderTextColor="#8898AA" />
            <TextInput style={styles.input} placeholder="Duración en Días (ej. 30)" value={plan.durationDays} onChangeText={v => handleInputChange('durationDays', v)} keyboardType="numeric" placeholderTextColor="#8898AA" />
            <TextInput style={[styles.input, styles.textArea]} placeholder="Descripción Breve" value={plan.description} onChangeText={v => handleInputChange('description', v)} multiline={true} placeholderTextColor="#8898AA" />
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="close-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator color="white" /> : <Text style={styles.saveButtonText}>Guardar Plan</Text>}
        </TouchableOpacity>
      </View>
      {isEditing && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color="white" />
          <Text style={styles.deleteButtonText}>Eliminar Plan</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  content: { flex: 1 },
  loader: { flex: 1, justifyContent: 'center' },
  header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  form: { padding: 20 },
  input: { backgroundColor: 'white', color: '#0A2540', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  textArea: { height: 100, textAlignVertical: 'top' },
  footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd', flexDirection: 'row', justifyContent: 'space-between' },
  footerButton: { backgroundColor: '#555', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, flex: 0.48 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  saveButton: { backgroundColor: '#27ae60', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, flex: 0.48 },
  saveButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  deleteButton: { backgroundColor: '#c0392b', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, margin: 15, marginTop: 0 },
  deleteButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default EditPlanScreen;