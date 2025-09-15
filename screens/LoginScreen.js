import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, SafeAreaView, Alert 
} from 'react-native';
import i18n from '../i18n';

// 1. Importa la herramienta de autenticación de Firebase
import auth from '@react-native-firebase/auth';

const LoginScreen = ({ navigation }) => {
  // 2. Creamos estados para guardar el email y la contraseña
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 3. La función que se ejecuta al presionar el botón "Iniciar Sesión"
  const handleLogin = async () => {
    // --- Validación ---
    if (!email || !password) {
      Alert.alert('Error', 'Por favor, ingresa tu email y contraseña.');
      return;
    }
    // --- Fin de la validación ---

    try {
      // 4. Llama a Firebase para iniciar sesión con el email y contraseña
      await auth().signInWithEmailAndPassword(email, password);

      // ¡Éxito! Si la línea anterior no dio error, el usuario ha iniciado sesión.
      // Firebase guarda el estado del usuario, por lo que la app ya "sabe" que está autenticado.
      // Navegamos al panel principal de la aplicación.
      // NOTA: Más adelante, haremos que este proceso sea automático al abrir la app.
      //navigation.replace('MainApp'); 

    } catch (error) {
      // 5. Manejo de errores de Firebase
      console.error(error); // Muestra el error completo en la consola para depuración
      
      // Usamos un código de error más genérico para la mayoría de los fallos de login
      Alert.alert(
        'Error de Inicio de Sesión',
        'El correo electrónico o la contraseña son incorrectos. Por favor, intenta de nuevo.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{i18n.t('login')}</Text> 
      
      <TextInput
        style={styles.input}
        placeholder={i18n.t('email_address')}
        placeholderTextColor="#8898AA"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail} // Guarda el email en el estado
      />
      <TextInput
        style={styles.input}
        placeholder={i18n.t('password')}
        placeholderTextColor="#8898AA"
        secureTextEntry
        value={password}
        onChangeText={setPassword} // Guarda la contraseña en el estado
      />

      <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
        <Text style={styles.primaryButtonText}>{i18n.t('login')}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

// ... (Los estilos se mantienen igual)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A2540', paddingHorizontal: 30 },
  title: { fontSize: 32, fontWeight: 'bold', color: 'white', marginVertical: 40, textAlign: 'center' },
  input: { backgroundColor: '#1E3A5F', color: 'white', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 20 },
  primaryButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 30 },
  primaryButtonText: { color: '#0A2540', fontSize: 18, fontWeight: 'bold' },
});

export default LoginScreen;