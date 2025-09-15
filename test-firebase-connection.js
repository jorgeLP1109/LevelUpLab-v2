// Script simple para probar conectividad con Firebase desde Node.js
// Este script NO usa React Native, es solo para probar la configuración desde el servidor

const admin = require('firebase-admin');
const path = require('path');

// Ruta al archivo de configuración del servicio account de Firebase
// NOTA: Este archivo debe obtenerse de la consola de Firebase
const serviceAccountPath = path.join(__dirname, 'firebase-service-account.json');

try {
  console.log('🔄 Intentando inicializar Firebase Admin...');
  
  // Verificar si el archivo de service account existe
  const fs = require('fs');
  if (!fs.existsSync(serviceAccountPath)) {
    console.log('❌ Archivo de service account no encontrado:', serviceAccountPath);
    console.log('📋 Para obtener este archivo:');
    console.log('1. Ve a Firebase Console > Project Settings > Service Accounts');
    console.log('2. Generar nueva clave privada');
    console.log('3. Guarda el archivo como firebase-service-account.json en la raíz del proyecto');
    process.exit(1);
  }
  
  const serviceAccount = require(serviceAccountPath);
  
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: 'leveluplab-ce5a8'
  });
  
  console.log('✅ Firebase Admin inicializado correctamente');
  
  const db = admin.firestore();
  
  console.log('🧪 Probando conectividad con Firestore...');
  
  // Prueba básica de escritura
  const testDoc = db.collection('_test').doc('connectivity-test');
  await testDoc.set({
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    message: 'Test desde Node.js',
    status: 'success'
  });
  
  console.log('✅ Escritura de prueba exitosa');
  
  // Prueba de lectura
  const docSnapshot = await testDoc.get();
  if (docSnapshot.exists) {
    console.log('✅ Lectura de prueba exitosa:', docSnapshot.data());
  } else {
    console.log('❌ Error: documento no encontrado después de escribir');
  }
  
  // Limpiar el documento de prueba
  await testDoc.delete();
  console.log('🧹 Documento de prueba eliminado');
  
  console.log('🎉 ¡Todas las pruebas pasaron! Firestore está funcionando correctamente');
  
} catch (error) {
  console.error('❌ Error en la prueba de Firebase:', error.message);
  console.error('📋 Detalles del error:', error);
  process.exit(1);
}
