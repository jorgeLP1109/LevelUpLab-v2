import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TextInput, 
  TouchableOpacity, Alert, Platform, ScrollView, 
  Image, ActivityIndicator 
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { firestoreOperation } from '../firebase-firestore-config';
import { getServerTimestamp, createTimestamp } from '../utils/firebase-utils';
import { fixCurrentUserCollections } from '../utils/fix-user-collections';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from 'react-native-vector-icons/Ionicons';

const EditProfileScreen = ({ navigation }) => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const [fullName, setFullName] = useState('');
    const [birthDate, setBirthDate] = useState(new Date());
    const [height, setHeight] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [photoPath, setPhotoPath] = useState(null);

    const [imageUri, setImageUri] = useState(null);
    const [newImageSelected, setNewImageSelected] = useState(null);

    const [currentWeight, setCurrentWeight] = useState('');
    const [currentBodyFat, setCurrentBodyFat] = useState('');

    const currentUser = auth().currentUser;
    const userRef = firestore().collection('users').doc(currentUser.uid);

    useEffect(() => {
        const loadUserData = async () => {
            try {
                console.log('EditProfile: Cargando datos del usuario...');
                const doc = await firestoreOperation('getDoc', 'users', currentUser.uid);
                
                if (doc.exists()) {
                    const data = doc.data();
                    setFullName(data.fullName || currentUser.displayName || '');
                    setBirthDate(data.birthDate ? data.birthDate.toDate() : new Date());
                    setHeight(data.height?.toString() || '');
                    if (data.photoPath) {
                        setPhotoPath(data.photoPath);
                        setImageUri(`file://${data.photoPath}`);
                    }
                } else {
                    // Si el documento no existe, usamos valores por defecto
                    console.log('EditProfile: User document does not exist, using default values');
                    setFullName(currentUser.displayName || currentUser.email?.split('@')[0] || '');
                    setBirthDate(new Date());
                    setHeight('');
                }
            } catch (error) {
                console.error('EditProfile: Error cargando datos del usuario:', error);
                // Usar valores por defecto en caso de error
                setFullName(currentUser.displayName || currentUser.email?.split('@')[0] || '');
                setBirthDate(new Date());
                setHeight('');
            } finally {
                setLoading(false);
            }
        };
        
        loadUserData();
    }, [currentUser.uid]);

    const selectImage = () => {
        launchImageLibrary({ mediaType: 'photo' }, (response) => {
            if (response.didCancel || response.errorCode) return;
            const selectedUri = response.assets[0].uri;
            setImageUri(selectedUri);
            setNewImageSelected(selectedUri);
        });
    };


    const handleSave = async () => {
        if (!fullName.trim() || !height.trim()) {
            Alert.alert("Datos incompletos", "El nombre y la altura son necesarios.");
            return;
        }
        setSaving(true);
        let finalPhotoPath = photoPath;

        if (newImageSelected) {
            const destinationPath = `${RNFS.DocumentDirectoryPath}/profile_${currentUser.uid}.jpg`;
            try {
                await RNFS.copyFile(newImageSelected, destinationPath);
                finalPhotoPath = destinationPath;
            } catch (error) {
                console.error("Error saving image:", error);
                Alert.alert("Error", "No se pudo guardar la imagen.");
                setSaving(false);
                return;
            }
        }

        try {
            console.log('EditProfile: Guardando datos del usuario...');
            // Usamos firestoreOperation con merge para crear el documento si no existe
            const userData = {
                fullName: fullName.trim(),
                birthDate: createTimestamp(birthDate),
                height: parseFloat(height),
                photoPath: finalPhotoPath,
                email: currentUser.email,
                role: 'customer', // Aseguramos que tenga rol
                updatedAt: new Date(),
            };
            
            await firestoreOperation('setDoc', 'users', currentUser.uid, userData);
            console.log('EditProfile: Datos del usuario guardados exitosamente');

            await currentUser.updateProfile({ displayName: fullName.trim() });
            console.log('EditProfile: Perfil de Auth actualizado');

            if (currentWeight.trim() || currentBodyFat.trim()) {
                console.log('EditProfile: Guardando entrada de progreso...');
                const progressData = {
                    date: new Date(),
                    weight: parseFloat(currentWeight) || null,
                    bodyFat: parseFloat(currentBodyFat) || null,
                };
                
                await firestoreOperation('addDoc', `users/${currentUser.uid}/progressEntries`, null, progressData);
                console.log('EditProfile: Entrada de progreso guardada exitosamente');
            }

            Alert.alert('¡Guardado!', 'Tu perfil y progreso han sido actualizados.');
            navigation.goBack();
        } catch (error) {
            console.error("EditProfile: Error updating profile:", error);
            Alert.alert("Error", "No se pudo guardar tu perfil. Error: " + error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.header}>Editar Perfil</Text>
                <ScrollView>
                    <TouchableOpacity style={styles.imageContainer} onPress={selectImage}>
                        {imageUri ? (
                            <Image source={{ uri: imageUri }} style={styles.profileImage} />
                        ) : (
                            <View style={styles.placeholderContainer}>
                                <Ionicons name="person" size={60} color="#8898AA" />
                            </View>
                        )}
                        <View style={styles.editIcon}><Ionicons name="camera" size={20} color="#0A2540" /></View>
                    </TouchableOpacity>

                    <View style={styles.form}>
                        <Text style={styles.label}>Datos Personales</Text>
                        <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="Nombre Completo" placeholderTextColor="#8898AA"/>
                        <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
                            <Text style={styles.dateText}>Fecha de Nacimiento: {birthDate.toLocaleDateString('es-ES')}</Text>
                        </TouchableOpacity>
                        {showDatePicker && (<DateTimePicker value={birthDate} mode="date" display="default" onChange={(event, selectedDate) => { setShowDatePicker(Platform.OS === 'ios'); setBirthDate(selectedDate || birthDate); }} />)}
                        <TextInput style={styles.input} value={height} onChangeText={setHeight} placeholder="Altura (cm)" keyboardType="numeric" placeholderTextColor="#8898AA"/>
                        
                        <Text style={styles.label}>Registrar Progreso de Hoy</Text>
                        <TextInput style={styles.input} value={currentWeight} onChangeText={setCurrentWeight} placeholder="Peso Actual (kg)" keyboardType="numeric" placeholderTextColor="#8898AA"/>
                        <TextInput style={styles.input} value={currentBodyFat} onChangeText={setCurrentBodyFat} placeholder="% Grasa Corporal (opcional)" keyboardType="numeric" placeholderTextColor="#8898AA"/>
                    </View>
                </ScrollView>
            </View>
            <View style={styles.footer}>
                <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
                    <Text style={styles.footerButtonText}>Volver</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
                    {saving ? <ActivityIndicator color="#0A2540" /> : <Text style={styles.saveButtonText}>Guardar Cambios</Text>}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A2540' },
    content: { flex: 1 },
    loader: { flex: 1, justifyContent: 'center', backgroundColor: '#0A2540' },
    header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
    imageContainer: { alignItems: 'center', marginVertical: 20, position: 'relative' },
    profileImage: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#333' },
    placeholderContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#1E3A5F', justifyContent: 'center', alignItems: 'center' },
    editIcon: { position: 'absolute', bottom: 5, right: '30%', backgroundColor: '#FFD700', padding: 8, borderRadius: 20, borderWidth: 2, borderColor: '#0A2540' },
    form: { paddingHorizontal: 20 },
    label: { color: 'white', fontSize: 18, fontWeight: 'bold', marginTop: 10, marginBottom: 10 },
    input: { backgroundColor: '#1E3A5F', color: 'white', height: 50, justifyContent: 'center', paddingLeft: 15, borderRadius: 8, fontSize: 16, marginBottom: 15 },
    dateText: { color: 'white', fontSize: 16 },
    footer: {
        padding: 15,
        backgroundColor: '#0A2540',
        borderTopWidth: 1,
        borderTopColor: '#1E3A5F',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    footerButton: {
        backgroundColor: '#1E3A5F',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 10,
        flex: 0.48, // Ocupa un poco menos de la mitad del espacio
    },
    footerButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    saveButton: {
        backgroundColor: '#FFD700',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        flex: 0.48, // Ocupa un poco menos de la mitad del espacio
    },
    saveButtonText: {
        color: '#0A2540',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default EditProfileScreen;