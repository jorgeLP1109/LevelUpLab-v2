import { firestoreOperation } from '../firebase-firestore-config';
import { getServerTimestamp } from './firebase-utils';
import auth from '@react-native-firebase/auth';

/**
 * Función para inicializar las subcolecciones de un usuario específico
 * @param {string} userId - UID del usuario
 */
export const initializeUserCollections = async (userId) => {
  console.log(`🏗️ Inicializando subcolecciones para usuario: ${userId}`);
  
  try {
    // Inicializar la subcolección children con un documento placeholder
    await firestoreOperation('setDoc', `users/${userId}/children`, '_placeholder', {
      _isPlaceholder: true,
      createdAt: new Date()
    });
    console.log('✅ Subcolección children inicializada');
    
    // Inicializar la subcolección bookings con un documento placeholder
    await firestoreOperation('setDoc', `users/${userId}/bookings`, '_placeholder', {
      _isPlaceholder: true,
      createdAt: new Date()
    });
    console.log('✅ Subcolección bookings inicializada');
    
    console.log('🎉 Subcolecciones del usuario inicializadas correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error inicializando subcolecciones del usuario:', error);
    throw error;
  }
};

/**
 * Función para arreglar el usuario actual si no tiene las subcolecciones
 */
export const fixCurrentUserCollections = async () => {
  const currentUser = auth().currentUser;
  if (!currentUser) {
    console.error('No hay usuario autenticado');
    return false;
  }
  
  console.log(`🔧 Arreglando subcolecciones para usuario actual: ${currentUser.uid}`);
  return await initializeUserCollections(currentUser.uid);
};

/**
 * Función para arreglar un usuario específico por email (solo para admins)
 * @param {string} email - Email del usuario a arreglar
 */
export const fixUserByEmail = async (email) => {
  try {
    console.log(`🔍 Buscando usuario con email: ${email}`);
    
    // Obtener todos los usuarios para encontrar el que coincida con el email
    const usersSnapshot = await firestoreOperation('getDocs', 'users');
    let userFound = null;
    
    usersSnapshot.forEach(doc => {
      const userData = doc.data();
      if (userData.email === email.toLowerCase()) {
        userFound = { id: doc.id, ...userData };
      }
    });
    
    if (!userFound) {
      console.error(`❌ Usuario con email ${email} no encontrado`);
      return false;
    }
    
    console.log(`✅ Usuario encontrado: ${userFound.id}`);
    return await initializeUserCollections(userFound.id);
  } catch (error) {
    console.error('❌ Error arreglando usuario por email:', error);
    throw error;
  }
};
