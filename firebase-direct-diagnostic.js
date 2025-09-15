// Script de diagnóstico directo de Firebase
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

console.log('🚀 === DIAGNÓSTICO DIRECTO DE FIREBASE ===');

async function runDirectDiagnostic() {
  try {
    // 1. Verificar autenticación
    console.log('1️⃣ Verificando autenticación...');
    const currentUser = auth().currentUser;
    
    if (!currentUser) {
      console.error('❌ NO HAY USUARIO AUTENTICADO');
      return;
    }
    
    console.log('✅ Usuario autenticado:');
    console.log(`   Email: ${currentUser.email}`);
    console.log(`   UID: ${currentUser.uid}`);
    console.log(`   Display Name: ${currentUser.displayName}`);
    console.log(`   Email Verified: ${currentUser.emailVerified}`);
    
    // 2. Probar lectura de documento de usuario
    console.log('\n2️⃣ Probando lectura de documento de usuario...');
    try {
      const userDocRef = firestore().collection('users').doc(currentUser.uid);
      const userDoc = await userDocRef.get();
      
      if (userDoc.exists) {
        console.log('✅ Documento de usuario existe:');
        console.log('   Datos:', JSON.stringify(userDoc.data(), null, 2));
      } else {
        console.log('⚠️ Documento de usuario NO EXISTE');
      }
    } catch (error) {
      console.error('❌ Error leyendo documento de usuario:', error.message);
      console.error('   Stack:', error.stack);
    }
    
    // 3. Probar escritura de documento de prueba
    console.log('\n3️⃣ Probando escritura de documento de prueba...');
    try {
      const testData = {
        message: 'Test directo',
        timestamp: new Date(),
        uid: currentUser.uid,
        testField: 'diagnostic-test'
      };
      
      const testDocRef = firestore().collection('_diagnostics').doc(`direct-test-${currentUser.uid}`);
      await testDocRef.set(testData);
      console.log('✅ Escritura de documento de prueba exitosa');
      
      // 4. Verificar que se escribió correctamente
      console.log('\n4️⃣ Verificando documento escrito...');
      const writtenDoc = await testDocRef.get();
      if (writtenDoc.exists) {
        console.log('✅ Documento escrito correctamente:');
        console.log('   Datos:', JSON.stringify(writtenDoc.data(), null, 2));
        
        // Limpiar documento de prueba
        await testDocRef.delete();
        console.log('🧹 Documento de prueba eliminado');
      } else {
        console.error('❌ Documento no se escribió correctamente');
      }
      
    } catch (error) {
      console.error('❌ Error en escritura/verificación:', error.message);
      console.error('   Code:', error.code);
      console.error('   Stack:', error.stack);
    }
    
    // 5. Probar creación/actualización de documento de usuario
    console.log('\n5️⃣ Probando creación/actualización de documento de usuario...');
    try {
      const userData = {
        fullName: currentUser.displayName || 'Usuario Test',
        email: currentUser.email,
        role: 'customer',
        lastLogin: new Date(),
        diagnosticRun: true,
        updatedAt: new Date()
      };
      
      const userDocRef = firestore().collection('users').doc(currentUser.uid);
      await userDocRef.set(userData, { merge: true });
      console.log('✅ Documento de usuario creado/actualizado exitosamente');
      
      // Verificar la actualización
      const updatedDoc = await userDocRef.get();
      if (updatedDoc.exists) {
        console.log('✅ Documento actualizado verificado:');
        console.log('   Datos:', JSON.stringify(updatedDoc.data(), null, 2));
      }
      
    } catch (error) {
      console.error('❌ Error creando/actualizando usuario:', error.message);
      console.error('   Code:', error.code);
      console.error('   Stack:', error.stack);
    }
    
    // 6. Probar consultas
    console.log('\n6️⃣ Probando consultas de Firestore...');
    try {
      const usersSnapshot = await firestore().collection('users').limit(5).get();
      console.log(`✅ Consulta exitosa: ${usersSnapshot.size} usuarios encontrados`);
      
      if (usersSnapshot.size > 0) {
        usersSnapshot.forEach(doc => {
          console.log(`   Usuario ID: ${doc.id}`);
          const data = doc.data();
          console.log(`   Email: ${data.email || 'N/A'}`);
          console.log(`   Role: ${data.role || 'N/A'}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Error en consulta:', error.message);
      console.error('   Code:', error.code);
    }
    
    console.log('\n🎉 Diagnóstico directo completo!');
    
  } catch (globalError) {
    console.error('❌ ERROR GLOBAL:', globalError.message);
    console.error('   Stack:', globalError.stack);
  }
}

// Exportar función para uso en React Native
export { runDirectDiagnostic };

// Para uso directo desde Node.js/testing
if (typeof global !== 'undefined' && global.__DEV__) {
  setTimeout(() => {
    runDirectDiagnostic();
  }, 2000);
}
