import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { getServerTimestamp } from '../../utils/firebase-utils';
import Ionicons from 'react-native-vector-icons/Ionicons';

const SendNotificationScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert("Campos requeridos", "Por favor, escribe un título y un mensaje.");
      return;
    }
    setSending(true);
    try {
      await firestore().collection('notifications').add({
        title: title.trim(),
        message: message.trim(),
        createdAt: getServerTimestamp(),
        // En el futuro, aquí podríamos añadir 'recipientId' o 'recipientGroup'
      });
      Alert.alert("¡Éxito!", "La notificación ha sido enviada a todos los usuarios.");
      setTitle('');
      setMessage('');
      navigation.goBack();
    } catch (error) {
      console.error("Error sending notification: ", error);
      Alert.alert("Error", "No se pudo enviar la notificación.");
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Enviar Notificación</Text>
        <View style={styles.form}>
          <TextInput 
            style={styles.input} 
            value={title} 
            onChangeText={setTitle} 
            placeholder="Título de la notificación" 
          />
          <TextInput 
            style={[styles.input, styles.textArea]} 
            value={message} 
            onChangeText={setMessage} 
            placeholder="Escribe tu mensaje aquí..." 
            multiline={true} 
          />
        </View>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Text style={styles.footerButtonText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSend} disabled={sending}>
          {sending ? <ActivityIndicator color="#0A2540" /> : <Text style={styles.saveButtonText}>Enviar</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20 },
    form: { padding: 20 },
    input: { backgroundColor: 'white', padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd', color: '#333' },
    textArea: { height: 150, textAlignVertical: 'top' },
    footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#888', padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    saveButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' },
    saveButtonText: { color: '#0A2540', fontSize: 16, fontWeight: 'bold' }
});

export default SendNotificationScreen;