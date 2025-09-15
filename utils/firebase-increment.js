import firestore from '@react-native-firebase/firestore';

/**
 * Función específica para crear increment usando Firebase v23+ syntax
 * Usa la sintaxis correcta para la versión actual
 */
export const createIncrement = (value) => {
  try {
    console.log('🔢 Creando increment con valor:', value);
    // En Firebase v23+, usar directamente desde el módulo importado
    const incrementValue = firestore.FieldValue.increment(value);
    console.log('✅ Increment creado exitosamente');
    return incrementValue;
  } catch (error) {
    console.error('❌ Error creando increment:', error);
    console.error('Detalles del error:', error.message);
    // Fallback: retornar el valor directo
    return value;
  }
};
