import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { Alert } from 'react-native';

/**
 * Herramienta de diagnóstico completo de Firebase
 * Identifica problemas de conectividad y configuración
 */
export const runFirebaseDiagnostic = async () => {
  console.log('🔍 ===== DIAGNÓSTICO COMPLETO DE FIREBASE =====');
  
  const results = {
    auth: { status: 'unknown', error: null, details: {} },
    firestore: { status: 'unknown', error: null, details: {} },
    connectivity: { status: 'unknown', error: null, details: {} },
    operations: { status: 'unknown', error: null, details: {} }
  };

  // 1. DIAGNÓSTICO DE FIREBASE AUTH
  try {
    console.log('🔐 Probando Firebase Auth...');
    const authInstance = auth();
    
    results.auth.details = {
      currentUser: authInstance.currentUser ? {
        uid: authInstance.currentUser.uid,
        email: authInstance.currentUser.email,
        displayName: authInstance.currentUser.displayName
      } : null,
      appName: authInstance.app.name,
      appOptions: authInstance.app.options
    };
    
    results.auth.status = 'success';
    console.log('✅ Firebase Auth funciona correctamente');
    console.log('   - Usuario actual:', results.auth.details.currentUser?.email || 'ninguno');
    
  } catch (error) {
    console.error('❌ Error en Firebase Auth:', error);
    results.auth.status = 'error';
    results.auth.error = error.message;
  }

  // 2. DIAGNÓSTICO DE FIRESTORE
  try {
    console.log('🗃️ Probando Firestore...');
    const firestoreInstance = firestore();
    
    results.firestore.details = {
      appName: firestoreInstance.app.name,
      settings: 'configured'
    };
    
    results.firestore.status = 'success';
    console.log('✅ Firestore instanciado correctamente');
    
  } catch (error) {
    console.error('❌ Error en Firestore:', error);
    results.firestore.status = 'error';
    results.firestore.error = error.message;
  }

  // 3. PRUEBA DE CONECTIVIDAD BÁSICA
  try {
    console.log('🌐 Probando conectividad básica...');
    const db = firestore();
    
    // Intentar una operación simple de lectura
    const testDoc = await db.collection('_diagnostic').doc('test').get();
    
    results.connectivity.details = {
      documentExists: testDoc.exists(),
      metadata: testDoc.metadata ? {
        hasPendingWrites: testDoc.metadata.hasPendingWrites,
        isFromCache: testDoc.metadata.isFromCache
      } : null
    };
    
    results.connectivity.status = 'success';
    console.log('✅ Conectividad básica funciona');
    console.log('   - Documento de prueba existe:', testDoc.exists());
    console.log('   - Desde caché:', testDoc.metadata?.isFromCache);
    
  } catch (error) {
    console.error('❌ Error de conectividad:', error);
    results.connectivity.status = 'error';
    results.connectivity.error = error.message;
    results.connectivity.details = {
      code: error.code,
      message: error.message,
      stack: error.stack
    };
  }

  // 4. PRUEBA DE OPERACIONES DE ESCRITURA
  if (results.auth.status === 'success' && results.auth.details.currentUser) {
    try {
      console.log('✍️ Probando operación de escritura...');
      const db = firestore();
      const testData = {
        timestamp: new Date(),
        userId: results.auth.details.currentUser.uid,
        diagnostic: true
      };
      
      await db.collection('_diagnostic').doc('write_test').set(testData);
      
      // Verificar que se escribió
      const writeCheck = await db.collection('_diagnostic').doc('write_test').get();
      
      results.operations.details = {
        writeSuccessful: writeCheck.exists(),
        writtenData: writeCheck.data(),
        isFromCache: writeCheck.metadata?.isFromCache
      };
      
      results.operations.status = 'success';
      console.log('✅ Operación de escritura exitosa');
      
      // Limpiar el documento de prueba
      await db.collection('_diagnostic').doc('write_test').delete();
      console.log('🗑️ Documento de prueba eliminado');
      
    } catch (error) {
      console.error('❌ Error en operación de escritura:', error);
      results.operations.status = 'error';
      results.operations.error = error.message;
      results.operations.details = {
        code: error.code,
        message: error.message
      };
    }
  } else {
    console.log('⏭️ Saltando prueba de escritura (no hay usuario autenticado)');
    results.operations.status = 'skipped';
    results.operations.details = { reason: 'No authenticated user' };
  }

  // 5. RESUMEN DEL DIAGNÓSTICO
  console.log('📊 ===== RESUMEN DEL DIAGNÓSTICO =====');
  console.log('Auth:', results.auth.status, results.auth.error || '✅');
  console.log('Firestore:', results.firestore.status, results.firestore.error || '✅');
  console.log('Conectividad:', results.connectivity.status, results.connectivity.error || '✅');
  console.log('Operaciones:', results.operations.status, results.operations.error || '✅');

  // Determinar estado general
  const hasErrors = Object.values(results).some(result => result.status === 'error');
  const overallStatus = hasErrors ? 'error' : 'success';

  console.log('🎯 Estado general de Firebase:', overallStatus === 'success' ? '✅ FUNCIONAL' : '❌ CON ERRORES');

  return {
    overallStatus,
    results,
    summary: {
      auth: results.auth.status,
      firestore: results.firestore.status,
      connectivity: results.connectivity.status,
      operations: results.operations.status
    }
  };
};

/**
 * Función específica para probar la creación de usuarios
 */
export const testUserCreation = async () => {
  console.log('👤 ===== PRUEBA DE CREACIÓN DE USUARIOS =====');
  
  try {
    const testEmail = `test_${Date.now()}@leveluplab.com`;
    const testPassword = 'TestPassword123';
    
    console.log('📝 Intentando crear usuario de prueba...');
    console.log('   Email:', testEmail);
    
    // Crear usuario
    const userCredential = await auth().createUserWithEmailAndPassword(testEmail, testPassword);
    console.log('✅ Usuario creado en Auth:', userCredential.user.uid);
    
    // Intentar crear documento en Firestore
    const userData = {
      email: testEmail,
      createdAt: new Date(),
      role: 'customer',
      testUser: true
    };
    
    await firestore().collection('users').doc(userCredential.user.uid).set(userData);
    console.log('✅ Documento de usuario creado en Firestore');
    
    // Limpiar - eliminar usuario de prueba
    await userCredential.user.delete();
    console.log('🗑️ Usuario de prueba eliminado');
    
    return { success: true, userId: userCredential.user.uid };
    
  } catch (error) {
    console.error('❌ Error en prueba de creación de usuario:', error);
    console.error('   Código:', error.code);
    console.error('   Mensaje:', error.message);
    
    return { success: false, error: error.message, code: error.code };
  }
};

/**
 * Función para mostrar diagnóstico en Alert
 */
export const showFirebaseDiagnosticAlert = async () => {
  const diagnostic = await runFirebaseDiagnostic();
  
  let message = 'Estado de Firebase:\n\n';
  message += `🔐 Auth: ${diagnostic.results.auth.status === 'success' ? '✅' : '❌'}\n`;
  message += `🗃️ Firestore: ${diagnostic.results.firestore.status === 'success' ? '✅' : '❌'}\n`;
  message += `🌐 Conectividad: ${diagnostic.results.connectivity.status === 'success' ? '✅' : '❌'}\n`;
  message += `✍️ Operaciones: ${diagnostic.results.operations.status === 'success' ? '✅' : '❌'}\n\n`;
  
  if (diagnostic.overallStatus === 'error') {
    message += '❌ Firebase tiene problemas. Revisa la consola para más detalles.';
  } else {
    message += '✅ Firebase funciona correctamente.';
  }
  
  Alert.alert('Diagnóstico de Firebase', message);
  
  return diagnostic;
};
