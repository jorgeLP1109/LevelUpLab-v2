import AsyncStorage from '@react-native-async-storage/async-storage';
import PersistentStorage from '../services/persistentStorage';

/**
 * Utilidad para limpiar completamente todos los datos locales
 * y forzar que la aplicación use Firebase real
 */

const STORAGE_KEYS = {
  BOOKINGS: '@LevelUpLab_bookings',
  CLASSES: '@LevelUpLab_classes',
  FAMILY_MEMBERS: '@LevelUpLab_familyMembers',
  USER_DATA: '@LevelUpLab_userData',
  // Posibles claves adicionales
  AUTH_DATA: '@LevelUpLab_auth',
  MOCK_DATA: '@LevelUpLab_mock',
  USER_PROFILE: '@LevelUpLab_profile',
  TEMP_USER: '@LevelUpLab_temp'
};

/**
 * Limpiar completamente todos los datos locales
 */
export const clearAllLocalData = async () => {
  console.log('🧹 Iniciando limpieza completa de datos locales...');
  
  try {
    // Limpiar todas las claves conocidas
    const keysToRemove = Object.values(STORAGE_KEYS);
    
    // Obtener todas las claves de AsyncStorage para encontrar cualquier clave relacionada
    const allKeys = await AsyncStorage.getAllKeys();
    const levelUpLabKeys = allKeys.filter(key => key.includes('LevelUpLab') || key.includes('@LevelUpLab'));
    
    // Combinar todas las claves a eliminar
    const allKeysToRemove = [...new Set([...keysToRemove, ...levelUpLabKeys])];
    
    console.log('🔍 Claves encontradas para eliminar:', allKeysToRemove);
    
    // Eliminar todas las claves
    await AsyncStorage.multiRemove(allKeysToRemove);
    
    // Usar el método del PersistentStorage también
    await PersistentStorage.clearAllData();
    
    console.log('✅ Limpieza completa de datos locales exitosa');
    console.log('📱 Reinicia la aplicación para usar Firebase real');
    
    return true;
  } catch (error) {
    console.error('❌ Error limpiando datos locales:', error);
    return false;
  }
};

/**
 * Mostrar información de todos los datos locales almacenados
 */
export const showLocalDataInfo = async () => {
  console.log('🔍 INFORMACIÓN DE DATOS LOCALES:');
  
  try {
    // Obtener todas las claves
    const allKeys = await AsyncStorage.getAllKeys();
    const levelUpLabKeys = allKeys.filter(key => key.includes('LevelUpLab') || key.includes('@LevelUpLab'));
    
    console.log('📋 Total de claves en AsyncStorage:', allKeys.length);
    console.log('🎯 Claves relacionadas con LevelUpLab:', levelUpLabKeys.length);
    
    // Mostrar contenido de cada clave relacionada
    for (const key of levelUpLabKeys) {
      try {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          const parsedValue = JSON.parse(value);
          console.log(`📄 ${key}:`, {
            type: typeof parsedValue,
            isArray: Array.isArray(parsedValue),
            hasData: parsedValue?.data ? 'Sí' : 'No',
            timestamp: parsedValue?.timestamp || 'N/A',
            size: value.length + ' caracteres'
          });
        }
      } catch (parseError) {
        console.log(`📄 ${key}: (No es JSON válido)`);
      }
    }
    
    // Información del PersistentStorage
    const storageInfo = await PersistentStorage.getStorageInfo();
    console.log('💾 Info PersistentStorage:', storageInfo);
    
  } catch (error) {
    console.error('❌ Error mostrando info de datos locales:', error);
  }
};

/**
 * Verificar si existen usuarios mock o temporales
 */
export const findMockUsers = async () => {
  console.log('👤 Buscando usuarios mock o temporales...');
  
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    
    for (const key of allKeys) {
      try {
        const value = await AsyncStorage.getItem(key);
        if (value && value.includes('mock-user')) {
          console.log(`🎭 Usuario mock encontrado en ${key}:`, value.substring(0, 200) + '...');
        }
      } catch (error) {
        // Ignorar errores de parsing
      }
    }
    
  } catch (error) {
    console.error('❌ Error buscando usuarios mock:', error);
  }
};

export default {
  clearAllLocalData,
  showLocalDataInfo,
  findMockUsers
};
