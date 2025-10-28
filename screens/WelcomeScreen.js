import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, Image } from 'react-native';

const WelcomeScreen = ({ navigation }) => {
  console.log('🔥 RADICAL WELCOME SCREEN REFRESH - FORCE UPDATE');
  const debugTimestamp = new Date().toLocaleTimeString();
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logoBackground}>
          <Image
            source={require('../logo/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <Text style={{color: 'red', marginTop: 10, fontSize: 18, fontWeight: 'bold'}}>
          🔥 RADICAL UPDATE: {debugTimestamp}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.primaryButtonText}>🔥 INICIAR SESIÓN - RADICAL</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.secondaryButtonText}>🔥 REGISTRO - RADICAL</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={styles.guestText}>🔥 CONTINUAR COMO INVITADO - RADICAL</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0A2540' 
  },
  logoContainer: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center',
    paddingTop: 60
  },
  logoBackground: {
    backgroundColor: '#2E3A8C',
    padding: 20,
    borderRadius: 8,
  },
  logoImage: {
    width: 180,
    height: 180,
    alignSelf: 'center',
  },
  buttonContainer: { 
    flex: 1, 
    paddingHorizontal: 40,
    justifyContent: 'flex-end',
    paddingBottom: 60
  },
  primaryButton: { 
    backgroundColor: '#FFD700', 
    paddingVertical: 16, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginBottom: 15 
  },
  primaryButtonText: { 
    color: '#0A2540', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  secondaryButton: {
    borderColor: '#FFD700',
    borderWidth: 2,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  secondaryButtonText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  guestText: { 
    color: 'white', 
    fontSize: 14, 
    textAlign: 'center', 
    textDecorationLine: 'underline' 
  },
});

export default WelcomeScreen;