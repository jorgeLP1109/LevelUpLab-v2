import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import i18n from '../i18n'; // Importamos nuestro configurador de idioma

const WelcomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>L</Text>
        <Text style={styles.appName}>LevelUp Lab</Text>
        <Text style={styles.welcomeText}>{i18n.t('welcome_title')}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.primaryButtonText}>{i18n.t('login')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.secondaryButtonText}>{i18n.t('signup')}</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={styles.guestText}>{i18n.t('continue_as_guest')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// Estilos basados en tu diseño (azul y dorado)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A2540' },
  logoContainer: { flex: 2, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 80, fontWeight: 'bold', color: '#FFD700' },
  appName: { fontSize: 32, fontWeight: 'bold', color: 'white', marginTop: 10 },
  welcomeText: { fontSize: 18, color: 'white', marginTop: 8 },
  buttonContainer: { flex: 1, paddingHorizontal: 30 },
  primaryButton: { backgroundColor: '#FFD700', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  primaryButtonText: { color: '#0A2540', fontSize: 18, fontWeight: 'bold' },
  secondaryButton: { borderWidth: 1, borderColor: '#FFD700', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  secondaryButtonText: { color: '#FFD700', fontSize: 18, fontWeight: 'bold' },
  guestText: { color: 'white', fontSize: 16, textAlign: 'center', textDecorationLine: 'underline' },
});

export default WelcomeScreen;