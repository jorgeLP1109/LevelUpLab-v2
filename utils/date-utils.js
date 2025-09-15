import { format } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Utilidad para manejar fechas de manera segura
 * Evita errores cuando las fechas son null o undefined
 */

/**
 * Convierte un timestamp de Firestore a Date de manera segura
 * @param {*} firestoreTimestamp - Timestamp de Firestore o Date
 * @returns {Date|null} - Date object o null si no es válido
 */
export const safeToDate = (firestoreTimestamp) => {
  try {
    if (!firestoreTimestamp) return null;
    
    // Si ya es un Date object, retornarlo directamente
    if (firestoreTimestamp instanceof Date) {
      return firestoreTimestamp;
    }
    
    // Si es un timestamp de Firestore con método toDate
    if (firestoreTimestamp && typeof firestoreTimestamp.toDate === 'function') {
      return firestoreTimestamp.toDate();
    }
    
    // Si es un string de fecha, intentar parsearlo
    if (typeof firestoreTimestamp === 'string') {
      const parsed = new Date(firestoreTimestamp);
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    
    // Si es un timestamp numérico
    if (typeof firestoreTimestamp === 'number') {
      return new Date(firestoreTimestamp);
    }
    
    return null;
  } catch (error) {
    console.warn('Error converting timestamp to date:', error);
    return null;
  }
};

/**
 * Formatea una fecha de manera segura
 * @param {*} firestoreTimestamp - Timestamp de Firestore o Date
 * @param {string} formatString - Formato de fecha (date-fns)
 * @param {string} fallback - Texto a mostrar si la fecha no es válida
 * @returns {string} - Fecha formateada o fallback
 */
export const safeFormatDate = (firestoreTimestamp, formatString = "d 'de' MMMM, yyyy", fallback = 'Fecha no disponible') => {
  const date = safeToDate(firestoreTimestamp);
  
  if (!date) return fallback;
  
  try {
    return format(date, formatString, { locale: es });
  } catch (error) {
    console.warn('Error formatting date:', error);
    return fallback;
  }
};

/**
 * Verifica si una fecha es válida
 * @param {*} firestoreTimestamp - Timestamp de Firestore o Date  
 * @returns {boolean} - True si la fecha es válida
 */
export const isValidDate = (firestoreTimestamp) => {
  return safeToDate(firestoreTimestamp) !== null;
};
