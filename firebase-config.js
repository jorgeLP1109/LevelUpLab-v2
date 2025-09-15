import { Platform } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// Configuración de Firebase para diferentes entornos
const configureFirebase = async () => {
  console.log('Firebase Config: Configurando Firebase...');
  
  try {
    // Configurar Firestore para usar la región correcta
    const firestoreInstance = firestore();
    console.log('Firebase Config: Firestore instanciado correctamente');
    
    // Configurar Auth para usar la región correcta si es necesario
    const authInstance = auth();
    console.log('Firebase Config: Auth instanciado correctamente');
    
    // Para depuración, forzar el uso de Firebase producción
    if (__DEV__) {
      console.log('Firebase Config: Modo desarrollo - usando configuración de producción');
      
      // Intentar configurar la región explícitamente
      try {
        // Configurar configuraciones específicas para mejorar conectividad
        console.log('Firebase Config: Aplicando configuraciones de conectividad...');
        
        // Configurar timeouts más largos para conexiones lentas
        firestoreInstance.settings({
          ignoreUndefinedProperties: true,
          host: 'firestore.googleapis.com',
          ssl: true,
        });
        
        console.log('Firebase Config: Configuraciones aplicadas exitosamente');
      } catch (settingsError) {
        console.log('Firebase Config: Error aplicando configuraciones (continuando):', settingsError.message);
      }
    }
    
    // Pequeña pausa para asegurar que todo esté inicializado
    await new Promise(resolve => setTimeout(resolve, 100));
    
  } catch (error) {
    console.error('Firebase Config: Error durante configuración:', error);
    throw error;
  }
  
  console.log('Firebase Config: Configuración completa');
};

export default configureFirebase;
