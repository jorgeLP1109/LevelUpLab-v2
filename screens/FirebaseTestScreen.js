import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export default function FirebaseTestScreen() {
  const [testResults, setTestResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (testName, success, message) => {
    setTestResults(prev => [...prev, { testName, success, message, timestamp: new Date().toLocaleTimeString() }]);
  };

  const runBasicTests = async () => {
    setTestResults([]);
    setIsLoading(true);
    addResult('Inicio', true, 'Comenzando pruebas de conectividad...');

    // Test 1: Verificar inicialización de Firebase Auth
    try {
      const authInstance = auth();
      addResult('Firebase Auth Init', true, 'Firebase Auth inicializado correctamente');
    } catch (error) {
      addResult('Firebase Auth Init', false, `Error: ${error.message}`);
    }

    // Test 2: Verificar inicialización de Firestore
    try {
      const firestoreInstance = firestore();
      addResult('Firestore Init', true, 'Firestore inicializado correctamente');
    } catch (error) {
      addResult('Firestore Init', false, `Error: ${error.message}`);
    }

    // Test 3: Prueba de escritura/lectura básica en Firestore
    try {
      addResult('Firestore Test', true, 'Intentando escribir documento de prueba...');
      
      const testDoc = {
        message: 'Prueba de conectividad',
        timestamp: new Date(), // Usar Date directamente para evitar errores
        testId: Date.now()
      };

      const docRef = await firestore().collection('test').add(testDoc);
      addResult('Firestore Write', true, `Documento creado con ID: ${docRef.id}`);

      // Intentar leer el documento
      const doc = await docRef.get();
      if (doc.exists) {
        addResult('Firestore Read', true, 'Documento leído correctamente');
        
        // Limpiar el documento de prueba
        await docRef.delete();
        addResult('Firestore Delete', true, 'Documento de prueba eliminado');
      } else {
        addResult('Firestore Read', false, 'No se pudo leer el documento');
      }

    } catch (error) {
      addResult('Firestore Test', false, `Error: ${error.code} - ${error.message}`);
    }

    // Test 4: Verificar estado de autenticación
    try {
      const currentUser = auth().currentUser;
      if (currentUser) {
        addResult('Auth State', true, `Usuario autenticado: ${currentUser.email || currentUser.uid}`);
      } else {
        addResult('Auth State', true, 'No hay usuario autenticado (normal)');
      }
    } catch (error) {
      addResult('Auth State', false, `Error: ${error.message}`);
    }

    addResult('Finalizado', true, 'Todas las pruebas completadas');
    setIsLoading(false);
  };

  const testFirebaseConnection = async () => {
    Alert.alert(
      'Prueba de Conexión',
      'Esto intentará conectar directamente con Firebase. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar', onPress: runBasicTests }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Diagnóstico Firebase</Text>
      
      <TouchableOpacity 
        style={styles.button}
        onPress={testFirebaseConnection}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Probando...' : 'Probar Conexión Firebase'}
        </Text>
      </TouchableOpacity>

      <ScrollView style={styles.resultsContainer}>
        {testResults.map((result, index) => (
          <View key={index} style={[
            styles.resultItem, 
            result.success ? styles.successItem : styles.errorItem
          ]}>
            <Text style={styles.resultTime}>{result.timestamp}</Text>
            <Text style={styles.resultTitle}>{result.testName}</Text>
            <Text style={styles.resultMessage}>{result.message}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsContainer: {
    flex: 1,
  },
  resultItem: {
    padding: 12,
    marginVertical: 4,
    borderRadius: 6,
    borderLeftWidth: 4,
  },
  successItem: {
    backgroundColor: '#e8f5e8',
    borderLeftColor: '#4CAF50',
  },
  errorItem: {
    backgroundColor: '#ffeaea',
    borderLeftColor: '#f44336',
  },
  resultTime: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  resultMessage: {
    fontSize: 12,
    color: '#666',
  },
});
