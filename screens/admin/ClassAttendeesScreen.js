import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ClassAttendeesScreen = ({ route, navigation }) => {
  const { classId, className } = route.params;
  const [loading, setLoading] = useState(true);
  const [attendees, setAttendees] = useState([]);

  useEffect(() => {
    const fetchAttendees = async () => {
      setLoading(true);
      const attendeesList = [];
      try {
        const usersSnapshot = await firestore().collection('users').get();

        for (const userDoc of usersSnapshot.docs) {
          const userId = userDoc.id;
          const userData = userDoc.data();

          const parentBookingQuery = await firestore().collection('users').doc(userId).collection('bookings').where('classId', '==', classId).get();
          if (!parentBookingQuery.empty) {
            attendeesList.push({ id: `${userId}-parent`, name: userData.fullName || 'Usuario Principal', type: 'Tutor' });
          }

          const childrenSnapshot = await firestore().collection('users').doc(userId).collection('children').get();
          for (const childDoc of childrenSnapshot.docs) {
            const childId = childDoc.id;
            const childData = childDoc.data();
            const childBookingQuery = await firestore().collection('users').doc(userId).collection('children').doc(childId).collection('bookings').where('classId', '==', classId).get();
            if (!childBookingQuery.empty) {
              attendeesList.push({ id: childId, name: childData.name, type: 'Hijo/a' });
            }
          }
        }
        setAttendees(attendeesList);
      } catch (error) {
        console.error("Error fetching attendees: ", error);
        Alert.alert("Error", "No se pudo cargar la lista de asistentes.");
      } finally {
        setLoading(false);
      }
    };

    fetchAttendees();
  }, [classId]);

  if (loading) {
    return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;
  }

  const renderItem = ({ item }) => (
    <View style={styles.attendeeItem}>
      <Ionicons name="person-circle" size={40} color="#0A2540" style={styles.attendeeIcon}/>
      <View style={styles.attendeeInfo}>
        <Text style={styles.attendeeName}>{item.name}</Text>
        <Text style={styles.attendeeType}>{item.type}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header} numberOfLines={1}>{className}</Text>
        <Text style={styles.subHeader}>Asistentes Inscritos ({attendees.length})</Text>
        <FlatList
          data={attendees}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>Nadie se ha inscrito en esta clase aún.</Text>}
        />
      </View>
      {/* --- FOOTER FIJO CON BOTÓN DE VOLVER --- */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Volver a Clases</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    loader: { flex: 1, justifyContent: 'center' },
    header: { 
        fontSize: 28, 
        fontWeight: 'bold', 
        color: '#0A2540', 
        textAlign: 'center', 
        paddingVertical: 20,
        paddingHorizontal: 15,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd'
    },
    subHeader: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: '#333', 
        padding: 15, 
        backgroundColor: '#f0f2f5' 
    },
    attendeeItem: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: 'white', 
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderBottomWidth: 1, 
        borderBottomColor: '#eee' 
    },
    attendeeIcon: {
        marginRight: 15,
    },
    attendeeInfo: { 
        flex: 1,
    },
    attendeeName: { 
        fontSize: 16, 
        fontWeight: 'bold', 
        color: '#0A2540' 
    },
    attendeeType: { 
        fontSize: 14, 
        color: '#555', 
        marginTop: 2 
    },
    emptyText: { 
        textAlign: 'center', 
        color: '#555', 
        marginTop: 50, 
        fontSize: 16 
    },
    footer: {
        padding: 15,
        backgroundColor: '#f0f2f5',
        borderTopWidth: 1,
        borderTopColor: '#ddd',
    },
    footerButton: {
        backgroundColor: '#555',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderRadius: 10,
    },
    footerButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
    }
});

export default ClassAttendeesScreen;