import firestore from '@react-native-firebase/firestore';
import { getServerTimestamp } from './utils/firebase-utils';

// Configuración específica para Firestore con manejo de regiones
export const initializeFirestore = () => {
  console.log('🌍 Inicializando Firestore con configuración específica...');
  
  try {
    const db = firestore();
    
    // DESHABILITADO: Settings ya no se pueden cambiar después de la inicialización
    // db.settings({
    //   ignoreUndefinedProperties: true,
    //   host: 'firestore.googleapis.com',
    //   ssl: true,
    //   cacheSizeBytes: firestore.CACHE_SIZE_UNLIMITED,
    // });
    
    console.log('✅ Firestore configurado correctamente (sin settings)');
    return db;
    
  } catch (error) {
    console.error('❌ Error configurando Firestore:', error);
    throw error;
  }
};

// Función para probar conectividad con diferentes endpoints
export const testFirestoreConnectivity = async () => {
  console.log('🧪 Probando conectividad con Firestore...');
  
  try {
    const db = initializeFirestore();
    
    // Prueba básica de conectividad
    console.log('📍 Probando conexión básica...');
    await db.collection('_test').doc('connectivity').set({
      timestamp: new Date(), // Usar Date directamente
      test: 'connectivity'
    });
    
    console.log('✅ Conectividad con Firestore confirmada');
    
    // Limpiar el documento de prueba
    await db.collection('_test').doc('connectivity').delete();
    console.log('🧹 Documento de prueba eliminado');
    
    return true;
    
  } catch (error) {
    console.error('❌ Fallo en prueba de conectividad:', {
      code: error.code,
      message: error.message,
      details: error.details || 'Sin detalles'
    });
    
    return false;
  }
};

// Función auxiliar para obtener una instancia configurada de Firestore
const getConfiguredFirestore = async () => {
  try {
    return initializeFirestore();
  } catch (error) {
    console.error('Error obteniendo Firestore configurado:', error);
    // Fallback a la instancia default
    return firestore();
  }
};

// Función wrapper para operaciones de Firestore con reintentos y operaciones CRUD
export const firestoreOperation = async (operation, collection, docId = null, data = null, options = {}) => {
  const maxRetries = 3;
  const retryDelay = 1000; // 1 segundo
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`FirestoreOperation: Attempt ${attempt} - ${operation} on ${collection}${docId ? `/${docId}` : ''}`);
      
      const db = await getConfiguredFirestore();
      let ref;
      
      switch (operation) {
        case 'getDoc':
          ref = db.collection(collection).doc(docId);
          return await ref.get();
          
        case 'setDoc':
          // Handle both simple collections and subcollections (paths with /)
          if (collection.includes('/')) {
            // This is a subcollection path like 'users/uid/children'
            const pathParts = collection.split('/');
            ref = db.collection(pathParts[0]);
            
            // Navigate to the proper subcollection
            for (let i = 1; i < pathParts.length; i += 2) {
              if (i + 1 < pathParts.length) {
                ref = ref.doc(pathParts[i]).collection(pathParts[i + 1]);
              }
            }
            ref = ref.doc(docId);
          } else {
            // Simple collection
            ref = db.collection(collection).doc(docId);
          }
          return await ref.set(data, { merge: true, ...options });
          
        case 'updateDoc':
          ref = db.collection(collection).doc(docId);
          return await ref.update(data);
          
        case 'deleteDoc':
          ref = db.collection(collection).doc(docId);
          return await ref.delete();
          
        case 'addDoc':
          // Handle both simple collections and subcollections (paths with /)
          if (collection.includes('/')) {
            // This is a subcollection path like 'users/uid/progressEntries'
            const pathParts = collection.split('/');
            ref = db.collection(pathParts[0]);
            
            // Navigate to the proper subcollection
            for (let i = 1; i < pathParts.length; i += 2) {
              if (i + 1 < pathParts.length) {
                ref = ref.doc(pathParts[i]).collection(pathParts[i + 1]);
              }
            }
          } else {
            // Simple collection
            ref = db.collection(collection);
          }
          return await ref.add(data);
          
        case 'getDocs':
          ref = db.collection(collection);
          return await ref.get();
          
        default:
          throw new Error(`Unsupported operation: ${operation}`);
      }
    } catch (error) {
      console.error(`FirestoreOperation: Attempt ${attempt} failed:`, {
        operation,
        collection,
        docId,
        error: error.message,
        code: error.code
      });
      
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
    }
  }
};

// Función legacy para compatibilidad (wrapper de función)
export const firestoreOperationLegacy = async (operation, retries = 3) => {
  let lastError;
  
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`🔄 Intento ${i + 1} de operación Firestore...`);
      const result = await operation();
      console.log(`✅ Operación Firestore exitosa en intento ${i + 1}`);
      return result;
      
    } catch (error) {
      lastError = error;
      console.warn(`⚠️ Intento ${i + 1} falló:`, error.code, error.message);
      
      if (i < retries - 1) {
        // Esperar antes del siguiente intento
        const delay = Math.pow(2, i) * 1000; // Backoff exponencial
        console.log(`⏰ Esperando ${delay}ms antes del siguiente intento...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  console.error('❌ Todos los intentos de Firestore fallaron');
  throw lastError;
};
