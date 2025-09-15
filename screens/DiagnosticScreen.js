import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, 
  ScrollView, ActivityIndicator 
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { 
  initializeFirestore, 
  testFirestoreConnectivity, 
  firestoreOperation 
} from '../firebase-firestore-config';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { clearAllLocalData, showLocalDataInfo, findMockUsers } from '../utils/cleanup-local-data';
import { runFirebaseDiagnostic, testUserCreation, showFirebaseDiagnosticAlert } from '../utils/firebase-diagnostic';
import { runComprehensiveFirebaseTest } from '../firebase-debug-test';
import { checkAuthenticationStatus, applyAuthenticationFix } from '../firebase-auth-fix';
import { runDirectDiagnostic } from '../firebase-direct-diagnostic';

const DiagnosticScreen = ({ navigation }) => {
  const [logs, setLogs] = useState([]);
  const [testing, setTesting] = useState(false);

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = { timestamp, message, type };
    setLogs(prev => [...prev, logEntry]);
    console.log(`[${timestamp}] ${message}`);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const runBasicTests = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      addLog('🚀 Iniciando pruebas de diagnóstico...', 'info');
      
      // 1. Verificar estado de autenticación
      const currentUser = auth().currentUser;
      if (currentUser) {
        addLog(`✅ Usuario autenticado: ${currentUser.email}`, 'success');
        addLog(`   UID: ${currentUser.uid}`, 'info');
      } else {
        addLog('❌ No hay usuario autenticado', 'error');
        return;
      }
      
      // 2. Probar inicialización de Firestore mejorada
      addLog('🔧 Probando inicialización mejorada de Firestore...', 'info');
      try {
        const db = initializeFirestore();
        addLog('✅ Inicialización mejorada de Firestore exitosa', 'success');
      } catch (error) {
        addLog(`❌ Error en inicialización mejorada: ${error.message}`, 'error');
      }
      
      // 3. Probar conectividad con función específica
      addLog('🌐 Probando conectividad específica...', 'info');
      try {
        const connectivityResult = await testFirestoreConnectivity();
        if (connectivityResult) {
          addLog('✅ Prueba de conectividad exitosa', 'success');
        } else {
          addLog('❌ Prueba de conectividad falló', 'error');
        }
      } catch (error) {
        addLog(`❌ Error en prueba de conectividad: ${error.message}`, 'error');
      }
      
      // 4. Probar firestoreOperation - Lectura de documento de usuario
      addLog('📖 Probando lectura con firestoreOperation...', 'info');
      try {
        const userDoc = await firestoreOperation('getDoc', 'users', currentUser.uid);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          addLog('✅ Lectura de usuario exitosa', 'success');
          addLog(`   Nombre: ${userData.fullName || 'Sin nombre'}`, 'info');
          addLog(`   Email: ${userData.email || 'Sin email'}`, 'info');
        } else {
          addLog('⚠️ Documento de usuario no existe', 'warning');
        }
      } catch (error) {
        addLog(`❌ Error en lectura con firestoreOperation: ${error.message}`, 'error');
      }
      
      // 5. Probar firestoreOperation - Escritura de documento de prueba
      addLog('✍️ Probando escritura con firestoreOperation...', 'info');
      try {
        const testData = {
          message: 'Prueba de diagnóstico',
          timestamp: new Date(), // Usar Date directamente
          uid: currentUser.uid
        };
        
        await firestoreOperation('setDoc', '_diagnostics', `test_${currentUser.uid}`, testData);
        addLog('✅ Escritura con firestoreOperation exitosa', 'success');
      } catch (error) {
        addLog(`❌ Error en escritura con firestoreOperation: ${error.message}`, 'error');
      }
      
      // 6. Probar lectura del documento de prueba
      addLog('🔍 Verificando documento de prueba...', 'info');
      try {
        const testDoc = await firestoreOperation('getDoc', '_diagnostics', `test_${currentUser.uid}`);
        if (testDoc.exists()) {
          addLog('✅ Verificación de documento de prueba exitosa', 'success');
          // Limpiar el documento de prueba
          await firestoreOperation('deleteDoc', '_diagnostics', `test_${currentUser.uid}`);
          addLog('🧹 Documento de prueba limpiado', 'info');
        } else {
          addLog('❌ Documento de prueba no encontrado', 'error');
        }
      } catch (error) {
        addLog(`❌ Error verificando documento de prueba: ${error.message}`, 'error');
      }
      
      // 7. Probar operaciones directas de Firestore (método anterior)
      addLog('🔄 Probando operaciones directas de Firestore...', 'info');
      try {
        const directDoc = await firestore().collection('_diagnostics').doc(`direct_${currentUser.uid}`).get();
        addLog('✅ Operación directa de lectura exitosa', 'success');
        
        await firestore().collection('_diagnostics').doc(`direct_${currentUser.uid}`).set({
          message: 'Prueba directa',
          timestamp: new Date(),
          uid: currentUser.uid
        });
        addLog('✅ Operación directa de escritura exitosa', 'success');
        
        // Limpiar
        await firestore().collection('_diagnostics').doc(`direct_${currentUser.uid}`).delete();
        addLog('🧹 Documento directo limpiado', 'info');
        
      } catch (error) {
        addLog(`❌ Error en operaciones directas: ${error.message}`, 'error');
      }
      
      addLog('🎉 Diagnóstico completo!', 'success');
      
    } catch (globalError) {
      addLog(`❌ Error global en diagnóstico: ${globalError.message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  const runLocalDataInfo = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      addLog('🔍 Analizando datos locales...', 'info');
      await showLocalDataInfo();
      addLog('📊 Información mostrada en consola', 'info');
      
      addLog('👤 Buscando usuarios mock...', 'info');
      await findMockUsers();
      addLog('🔍 Búsqueda de usuarios mock completa', 'info');
      
      addLog('✅ Análisis de datos locales completo!', 'success');
      
    } catch (error) {
      addLog(`❌ Error analizando datos locales: ${error.message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  const runCleanupLocalData = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      addLog('🧹 Iniciando limpieza de datos locales...', 'info');
      addLog('⚠️ ADVERTENCIA: Esto eliminará TODOS los datos locales', 'warning');
      
      const success = await clearAllLocalData();
      
      if (success) {
        addLog('✅ Limpieza completa exitosa!', 'success');
        addLog('📱 REINICIA LA APLICACIÓN para usar Firebase real', 'warning');
        addLog('🔄 Cierra y vuelve a abrir la app completamente', 'warning');
      } else {
        addLog('❌ Error en la limpieza de datos locales', 'error');
      }
      
    } catch (error) {
      addLog(`❌ Error limpiando datos locales: ${error.message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  const runUserDataTest = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        addLog('❌ No hay usuario autenticado', 'error');
        return;
      }
      
      addLog('👤 Probando operaciones específicas de usuario...', 'info');
      
      // Probar crear/actualizar documento de usuario
      const userData = {
        fullName: currentUser.displayName || 'Usuario de Prueba',
        email: currentUser.email,
        role: 'customer',
        lastLogin: new Date(), // Usar Date directamente
        diagnosticRun: true
      };
      
      addLog('💾 Guardando datos de usuario...', 'info');
      await firestoreOperation('setDoc', 'users', currentUser.uid, userData);
      addLog('✅ Datos de usuario guardados exitosamente', 'success');
      
      // Verificar los datos guardados
      addLog('📖 Leyendo datos guardados...', 'info');
      const savedDoc = await firestoreOperation('getDoc', 'users', currentUser.uid);
      if (savedDoc.exists()) {
        addLog('✅ Datos leídos correctamente', 'success');
        addLog(`   Datos: ${JSON.stringify(savedDoc.data(), null, 2)}`, 'info');
      } else {
        addLog('❌ No se pudieron leer los datos guardados', 'error');
      }
      
      addLog('🎉 Prueba de datos de usuario completa!', 'success');
      
    } catch (error) {
      addLog(`❌ Error en prueba de datos de usuario: ${error.message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  // Nueva función de diagnóstico avanzado
  const runAdvancedDiagnostic = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      addLog('🔍 Ejecutando diagnóstico avanzado de Firebase...', 'info');
      const diagnostic = await runFirebaseDiagnostic();
      
      addLog(`📊 Estado general: ${diagnostic.overallStatus === 'success' ? '✅ FUNCIONAL' : '❌ CON ERRORES'}`, 
             diagnostic.overallStatus === 'success' ? 'success' : 'error');
      
      // Mostrar resumen en logs
      Object.entries(diagnostic.summary).forEach(([component, status]) => {
        const emoji = status === 'success' ? '✅' : status === 'error' ? '❌' : '⏭️';
        addLog(`   ${component}: ${emoji} ${status}`, status);
      });
      
      addLog('📋 Revisa la consola para detalles completos', 'info');
      
    } catch (error) {
      addLog(`❌ Error en diagnóstico avanzado: ${error.message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  // Nueva función para probar creación de usuarios
  const runUserCreationTest = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      addLog('👤 Probando creación de usuarios en Firebase...', 'info');
      addLog('⚠️ Creando usuario temporal para pruebas', 'warning');
      
      const result = await testUserCreation();
      
      if (result.success) {
        addLog('✅ Prueba de creación exitosa!', 'success');
        addLog(`   Usuario temporal creado: ${result.userId}`, 'info');
        addLog('🗑️ Usuario temporal eliminado automáticamente', 'info');
      } else {
        addLog('❌ Error en creación de usuario', 'error');
        addLog(`   Código: ${result.code}`, 'error');
        addLog(`   Mensaje: ${result.error}`, 'error');
      }
      
    } catch (error) {
      addLog(`❌ Error en prueba de creación: ${error.message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  // 🔥 NUEVA FUNCION: Diagnóstico Directo de Firebase
  const runDirectFirebaseDiagnostic = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      addLog('🚀 === DIAGNÓSTICO DIRECTO DE FIREBASE ===', 'info');
      addLog('📋 Revisar la consola para detalles completos...', 'info');
      
      // Ejecutar diagnóstico directo y capturar salida
      await runDirectDiagnostic();
      
      addLog('✅ Diagnóstico directo completado', 'success');
      addLog('📋 Todos los detalles están en la consola', 'info');
      
    } catch (error) {
      addLog(`❌ Error en diagnóstico directo: ${error.message}`, 'error');
      console.error('Error completo:', error);
    } finally {
      setTesting(false);
    }
  };

  // 🔥 NUEVA FUNCION: Fix Rapido de Firebase
  const runQuickFirebaseFix = async () => {
    if (testing) return;
    setTesting(true);
    clearLogs();
    
    try {
      addLog('🚀 === FIX RÁPIDO DE FIREBASE ===', 'info');
      addLog('🔧 Aplicando soluciones automáticas...', 'info');
      
      // Paso 1: Verificar estado actual de autenticación
      addLog('1️⃣ Verificando autenticación...', 'info');
      const authStatus = checkAuthenticationStatus();
      
      if (!authStatus.isAuthenticated) {
        addLog('⚠️ Usuario no autenticado, aplicando fix...', 'warning');
        
        // Aplicar fix de autenticación automáticamente
        const authResult = await applyAuthenticationFix();
        
        if (authResult.success) {
          addLog('✅ Fix de autenticación aplicado exitosamente', 'success');
        } else {
          addLog('❌ Fix de autenticación falló', 'error');
          addLog(`   Error: ${authResult.error}`, 'error');
        }
      } else {
        addLog('✅ Usuario ya autenticado', 'success');
      }
      
      // Paso 2: Ejecutar diagnóstico completo
      addLog('2️⃣ Ejecutando diagnóstico completo...', 'info');
      const diagnosticResult = await runComprehensiveFirebaseTest();
      
      if (diagnosticResult.overallStatus === 'success') {
        addLog('🎉 ¡FIREBASE ESTÁ FUNCIONANDO CORRECTAMENTE!', 'success');
        addLog('   ✅ Autenticación: OK', 'success');
        addLog('   ✅ Firestore: OK', 'success');
        addLog('   ✅ Conectividad: OK', 'success');
      } else {
        addLog('⚠️ Aún hay algunos problemas detectados', 'warning');
        Object.entries(diagnosticResult.summary).forEach(([component, status]) => {
          const emoji = status === 'success' ? '✅' : '❌';
          const type = status === 'success' ? 'success' : 'error';
          addLog(`   ${emoji} ${component}: ${status}`, type);
        });
      }
      
      addLog('📋 Revisa los logs anteriores para más detalles', 'info');
      addLog('🔄 Si persisten problemas, reinicia la aplicación', 'info');
      
    } catch (error) {
      addLog(`❌ Error en fix rápido: ${error.message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  const getLogIcon = (type) => {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      default: return 'ℹ️';
    }
  };

  const getLogColor = (type) => {
    switch (type) {
      case 'success': return '#4CAF50';
      case 'error': return '#F44336';
      case 'warning': return '#FF9800';
      default: return '#2196F3';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Diagnóstico de Firebase</Text>
        
        <View style={styles.buttonGrid}>
          {/* 🔥 BOTÓN DE FIX RÁPIDO - PRINCIPAL */}
          <TouchableOpacity 
            style={[styles.quickFixButton, testing && styles.disabledButton]} 
            onPress={runQuickFirebaseFix}
            disabled={testing}
          >
            {testing ? <ActivityIndicator color="white" /> : null}
            <Text style={styles.quickFixButtonText}>
              {testing ? 'Aplicando Fix...' : '🚀 FIX RAPIDO'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.testButton, testing && styles.disabledButton]} 
            onPress={runBasicTests}
            disabled={testing}
          >
            {testing ? <ActivityIndicator color="#0A2540" /> : null}
            <Text style={styles.testButtonText}>
              {testing ? 'Probando...' : 'Pruebas Básicas'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.testButton, testing && styles.disabledButton]} 
            onPress={runAdvancedDiagnostic}
            disabled={testing}
          >
            {testing ? <ActivityIndicator color="#0A2540" /> : null}
            <Text style={styles.testButtonText}>
              {testing ? 'Probando...' : '🔍 Avanzado'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.testButton, testing && styles.disabledButton]} 
            onPress={runUserDataTest}
            disabled={testing}
          >
            {testing ? <ActivityIndicator color="#0A2540" /> : null}
            <Text style={styles.testButtonText}>
              {testing ? 'Probando...' : 'Datos Usuario'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.testButton, testing && styles.disabledButton]} 
            onPress={runUserCreationTest}
            disabled={testing}
          >
            {testing ? <ActivityIndicator color="#0A2540" /> : null}
            <Text style={styles.testButtonText}>
              {testing ? 'Probando...' : '👤 Crear Usuario'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.infoButton, testing && styles.disabledButton]} 
            onPress={runLocalDataInfo}
            disabled={testing}
          >
            {testing ? <ActivityIndicator color="white" /> : null}
            <Text style={styles.infoButtonText}>
              {testing ? 'Analizando...' : '📊 Datos Locales'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.cleanupButton, testing && styles.disabledButton]} 
            onPress={runCleanupLocalData}
            disabled={testing}
          >
            {testing ? <ActivityIndicator color="white" /> : null}
            <Text style={styles.cleanupButtonText}>
              {testing ? 'Limpiando...' : '🧹 Limpiar Todo'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.logHeader}>
          <Text style={styles.logTitle}>Registros de Diagnóstico</Text>
          <TouchableOpacity onPress={clearLogs} style={styles.clearButton}>
            <Ionicons name="trash-outline" size={20} color="#FFD700" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.logContainer}>
          {logs.length === 0 ? (
            <Text style={styles.noLogs}>No hay registros. Ejecuta una prueba para comenzar.</Text>
          ) : (
            logs.map((log, index) => (
              <View key={index} style={styles.logEntry}>
                <Text style={[styles.logMessage, { color: getLogColor(log.type) }]}>
                  {getLogIcon(log.type)} [{log.timestamp}] {log.message}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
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
  content: { flex: 1, padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 20 },
  buttonGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap',
    justifyContent: 'space-between', 
    marginBottom: 20,
    gap: 10
  },
  testButton: { 
    backgroundColor: '#FFD700', 
    padding: 15, 
    borderRadius: 8, 
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    flex: 1,
    gap: 10
  },
  disabledButton: { backgroundColor: '#999' },
  testButtonText: { color: '#0A2540', fontSize: 14, fontWeight: 'bold' },
  quickFixButton: {
    backgroundColor: '#4CAF50', // Verde para indicar que es la solución
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%', // Botón ancho completo
    marginBottom: 10,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  quickFixButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  infoButton: { 
    backgroundColor: '#2196F3', 
    padding: 15, 
    borderRadius: 8, 
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: '48%',
    gap: 10
  },
  infoButtonText: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  cleanupButton: { 
    backgroundColor: '#F44336', 
    padding: 15, 
    borderRadius: 8, 
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    width: '48%',
    gap: 10
  },
  cleanupButtonText: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  logTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  clearButton: { padding: 5 },
  logContainer: { 
    flex: 1, 
    backgroundColor: '#1E3A5F', 
    borderRadius: 8, 
    padding: 10 
  },
  noLogs: { color: '#8898AA', fontStyle: 'italic', textAlign: 'center', marginTop: 20 },
  logEntry: { marginBottom: 8 },
  logMessage: { 
    fontSize: 12, 
    fontFamily: 'monospace', 
    lineHeight: 16 
  },
  footer: { 
    padding: 15, 
    backgroundColor: '#0A2540', 
    borderTopWidth: 1, 
    borderTopColor: '#1E3A5F' 
  },
  footerButton: { 
    backgroundColor: '#1E3A5F', 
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
  }
});

export default DiagnosticScreen;
