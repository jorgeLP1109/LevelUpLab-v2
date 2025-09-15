import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TextInput, 
  TouchableOpacity, Alert, Switch, ScrollView, 
  KeyboardAvoidingView, Platform, ActivityIndicator 
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { firestoreOperation } from '../firebase-firestore-config';
import { getServerTimestamp, createTimestamp } from '../utils/firebase-utils';
import i18n from '../i18n';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';

const SignUpScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState(new Date()); // Estado para la fecha de nacimiento
  const [showDatePicker, setShowDatePicker] = useState(false); // Para mostrar/ocultar el calendario
  
  const [isPrivacyAccepted, setIsPrivacyAccepted] = useState(false);
  const [isLiabilityAccepted, setIsLiabilityAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      Alert.alert('Campos Incompletos', 'Nombre, email y contraseña son obligatorios.');
      return;
    }
    if (!isPrivacyAccepted || !isLiabilityAccepted) {
      Alert.alert('Términos Requeridos', 'Debes aceptar los términos y condiciones para continuar.');
      return;
    }

    setSaving(true);
    try {
      console.log('🚀 Iniciando proceso de registro...');
      
      // Verificar conectividad con Firebase de forma más simple
      console.log('🔍 Verificando conectividad con Firebase Auth...');
      try {
        // Prueba simple de conexión con Firebase Auth
        const currentUser = auth().currentUser;
        console.log('✅ Firebase Auth conectado, usuario actual:', currentUser?.uid || 'ninguno');
      } catch (connectError) {
        console.error('❌ Error inicial con Firebase:', connectError);
        // No fallar aquí, continuar con el registro
      }

      console.log('🔐 Creando usuario en Firebase Auth...');
      const userCredential = await auth().createUserWithEmailAndPassword(email.trim(), password);
      console.log('✅ Usuario creado en Auth:', userCredential.user.uid);

      if (userCredential.user) {
        const user = userCredential.user;
        
        console.log('📝 Actualizando perfil de usuario...');
        await user.updateProfile({ displayName: fullName.trim() });
        console.log('✅ Perfil actualizado');

        console.log('💾 Intentando guardar en Firestore...');
        try {
          const userData = {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            birthDate: createTimestamp(birthDate),
            createdAt: new Date(),
            role: 'customer',
            height: null,
            photoPath: null,
            // Campos para asegurar compatibilidad con el sistema de reservas
            membership: {
              status: 'pending',
              planName: null,
              endDate: null
            }
          };
          
          await firestoreOperation('setDoc', 'users', user.uid, userData);
          console.log('✅ Datos guardados en Firestore exitosamente');
          
          console.log('🏗️ Inicializando subcolecciones del usuario...');
          // Inicializar la subcolección children con un documento placeholder
          await firestoreOperation('setDoc', `users/${user.uid}/children`, '_placeholder', {
            _isPlaceholder: true,
            createdAt: new Date()
          });
          
          // Inicializar la subcolección bookings con un documento placeholder
          await firestoreOperation('setDoc', `users/${user.uid}/bookings`, '_placeholder', {
            _isPlaceholder: true,
            createdAt: new Date()
          });
          
          console.log('✅ Subcolecciones inicializadas correctamente');
        } catch (firestoreError) {
          console.error('⚠️ Error guardando en Firestore (continuando sin Firestore):', firestoreError);
          // No fallar si Firestore falla, el usuario ya está creado en Auth
        }
        
        Alert.alert('¡Registro Exitoso!', 'Tu cuenta ha sido creada exitosamente.');
        // No navegamos manualmente - el AuthContext se encargará de detectar el cambio de estado
      }

    } catch (error) {
      console.error('❌ Error completo en registro:', {
        message: error.message,
        code: error.code,
        stack: error.stack,
        name: error.name
      });
      
      let errorMessage = 'Ocurrió un error inesperado al registrar tu cuenta.';
      
      if (error.code === 'auth/email-already-in-use') { 
        errorMessage = 'Esa dirección de correo ya está en uso.';
      }
      else if (error.code === 'auth/invalid-email') { 
        errorMessage = 'Esa dirección de correo no es válida.';
      }
      else if (error.code === 'auth/weak-password') { 
        errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
      }
      else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Error de red. Verifica tu conexión a internet.';
      }
      else if (error.code === 'auth/api-key-not-valid') {
        errorMessage = 'Error de configuración de Firebase.';
      }
      
      Alert.alert('Error', errorMessage + ` (Código: ${error.code || 'desconocido'})`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={styles.content}>
          <Text style={styles.header}>Crear Cuenta</Text>
          <ScrollView>
            <View style={styles.form}>
              <TextInput style={styles.input} placeholder={i18n.t('full_name')} value={fullName} onChangeText={setFullName} placeholderTextColor="#8898AA"/>
              <TextInput style={styles.input} placeholder={i18n.t('email_address')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#8898AA"/>
              <TextInput style={styles.input} placeholder={i18n.t('password')} value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#8898AA"/>
              
              {/* --- CAMPO DE FECHA DE NACIMIENTO AÑADIDO --- */}
              <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
                <Text style={styles.dateText}>Fecha de Nacimiento: {birthDate.toLocaleDateString('es-ES')}</Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker value={birthDate} mode="date" display="spinner" onChange={(event, selectedDate) => { setShowDatePicker(Platform.OS === 'ios'); setBirthDate(selectedDate || birthDate); }} />
              )}

              <View style={styles.switchContainer}>
                <Text style={styles.switchLabel}>{i18n.t('accept_privacy')}</Text>
                <Switch trackColor={{ false: "#767577", true: "#FFD700" }} thumbColor={"#f4f3f4"} onValueChange={() => setIsPrivacyAccepted(v => !v)} value={isPrivacyAccepted}/>
              </View>
              <View style={styles.switchContainer}>
                <Text style={styles.switchLabel}>{i18n.t('accept_liability')}</Text>
                <Switch trackColor={{ false: "#767577", true: "#FFD700" }} thumbColor={"#f4f3f4"} onValueChange={() => setIsLiabilityAccepted(v => !v)} value={isLiabilityAccepted}/>
              </View>
              
              <TouchableOpacity style={styles.actionButton} onPress={handleSignUp} disabled={saving}>
                {saving ? <ActivityIndicator color="#0A2540"/> : <Text style={styles.actionButtonText}>{i18n.t('accept_and_continue')}</Text>}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
        <View style={styles.footer}>
            <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
              <Text style={styles.footerButtonText}>Volver</Text>
            </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A2540' },
  content: { flex: 1 },
  header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
  form: { paddingHorizontal: 20 },
  input: { backgroundColor: '#1E3A5F', color: 'white', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 15, height: 50, justifyContent: 'center' },
  dateText: { color: 'white', fontSize: 16 },
  switchContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  switchLabel: { color: 'white', fontSize: 14, flex: 1, marginRight: 10 },
  actionButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  actionButtonText: { color: '#0A2540', fontSize: 18, fontWeight: 'bold' },
  footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
  footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default SignUpScreen;