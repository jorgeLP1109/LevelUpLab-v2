import firestore from '@react-native-firebase/firestore';

/**
 * Utilidades centralizadas para Firebase Firestore - Versión Simplificada
 * Evita las funciones problemáticas y usa fechas JavaScript normales
 */

/**
 * Obtener timestamp actual como Date object
 * Evitamos usar serverTimestamp() que está causando problemas
 * @returns {Date} Fecha actual
 */
export const getServerTimestamp = () => {
  // Usar directamente new Date() que es compatible con Firestore
  return new Date();
};

/**
 * Obtener una instancia de Firestore de forma segura
 * @returns {Object} Firestore instance
 */
export const getFirestoreInstance = () => {
  try {
    return firestore();
  } catch (error) {
    console.error('Firebase Utils: Error getting Firestore instance:', error);
    throw new Error('Firebase not initialized properly');
  }
};

/**
 * Crear timestamp - Versión simplificada
 * Usa directamente Date objects que Firestore acepta nativamente
 * @param {Date} date - Fecha para convertir
 * @returns {Date} Date object compatible con Firestore
 */
export const createTimestamp = (date) => {
  // Verificar que la fecha sea válida
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    console.warn('Firebase Utils: Invalid date provided, using current date');
    return new Date();
  }
  
  // Firestore acepta Date objects nativamente, no necesitamos convertir
  return date;
};

/**
 * Verificar si Firebase está inicializado correctamente
 * @returns {boolean} true si Firebase está listo
 */
export const isFirebaseReady = () => {
  try {
    const db = firestore();
    return db !== null && db !== undefined;
  } catch (error) {
    console.error('Firebase Utils: Firebase not ready:', error);
    return false;
  }
};

/**
 * Obtener FieldValue para operaciones de arrays y otros
 * @returns {Object} Firebase FieldValue
 */
export const getFieldValue = () => {
  try {
    return firestore().FieldValue;
  } catch (error) {
    console.error('Firebase Utils: Error getting FieldValue:', error);
    throw new Error('Firebase FieldValue not available');
  }
};

// Funciones específicas para operaciones comunes
export const deleteField = () => {
  try {
    return firestore().FieldValue.delete();
  } catch (error) {
    console.error('Firebase Utils: Error creating delete field:', error);
    return null;
  }
};

export const arrayUnion = (...elements) => {
  try {
    return firestore().FieldValue.arrayUnion(...elements);
  } catch (error) {
    console.error('Firebase Utils: Error creating arrayUnion:', error);
    return elements;
  }
};

export const arrayRemove = (...elements) => {
  try {
    return firestore().FieldValue.arrayRemove(...elements);
  } catch (error) {
    console.error('Firebase Utils: Error creating arrayRemove:', error);
    return [];
  }
};

export const increment = (n) => {
  try {
    const db = firestore();
    return db.FieldValue.increment(n);
  } catch (error) {
    console.error('Firebase Utils: Error creating increment:', error);
    // Si falla, retornamos el número directamente como fallback
    return n;
  }
};
