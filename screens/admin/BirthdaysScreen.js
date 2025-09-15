import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, TouchableOpacity, FlatList, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { format, parseISO, getYear } from 'date-fns';
import { es } from 'date-fns/locale';

LocaleConfig.locales['es'] = {
  monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  monthNamesShort: ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'],
  dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  dayNamesShort: ['Dom.', 'Lun.', 'Mar.', 'Mié.', 'Jue.', 'Vie.', 'Sáb.'],
  today: 'Hoy'
};
LocaleConfig.defaultLocale = 'es';

const BirthdaysScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [markedDates, setMarkedDates] = useState({});
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [birthdaysForSelectedDay, setBirthdaysForSelectedDay] = useState([]);
  const [allBirthdays, setAllBirthdays] = useState({});

  useEffect(() => {
    const fetchBirthdays = async () => {
      try {
        const usersSnapshot = await firestore().collection('users').get();
        const birthdays = {};

        const processBirthday = (person, type) => {
          if (person.birthDate && person.birthDate.toDate) {
            const date = person.birthDate.toDate();
            const key = format(date, 'MM-dd');
            if (!birthdays[key]) birthdays[key] = [];
            birthdays[key].push({ name: person.name || person.fullName, type: type });
          }
        };

        const childrenPromises = usersSnapshot.docs.map(userDoc => userDoc.ref.collection('children').get());
        const childrenSnapshotsByParent = await Promise.all(childrenPromises);

        usersSnapshot.docs.forEach((userDoc, index) => {
          processBirthday(userDoc.data(), 'Tutor');
          const childrenSnapshot = childrenSnapshotsByParent[index];
          childrenSnapshot.forEach(childDoc => processBirthday(childDoc.data(), 'Hijo/a'));
        });
        
        setAllBirthdays(birthdays);
        generateMarkers(birthdays, new Date());
      } catch (error) {
        console.error("Error fetching birthdays: ", error);
        Alert.alert("Error", "No se pudieron cargar los cumpleaños.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchBirthdays();
  }, []);

  const generateMarkers = (birthdays, centerDate) => {
    const markers = {};
    const centerYear = getYear(centerDate);
    const yearsToMark = [centerYear - 2, centerYear - 1, centerYear, centerYear + 1, centerYear + 2];

    Object.keys(birthdays).forEach(monthDayKey => {
      yearsToMark.forEach(year => {
        const dateStr = `${year}-${monthDayKey}`;
        markers[dateStr] = { marked: true, dotColor: '#FFD700' };
      });
    });
    setMarkedDates(markers);
    
    const todayKey = format(centerDate, 'MM-dd');
    setBirthdaysForSelectedDay(allBirthdays[todayKey] || []);
  };

  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
    const monthDayKey = format(parseISO(day.dateString), 'MM-dd');
    setBirthdaysForSelectedDay(allBirthdays[monthDayKey] || []);
  };
  
  const onMonthChange = (month) => {
    generateMarkers(allBirthdays, new Date(month.dateString));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Calendario de Cumpleaños</Text>
        {loading ? <ActivityIndicator size="large" color="#0A2540" /> :
          <Calendar
            markedDates={markedDates}
            onDayPress={onDayPress}
            onMonthChange={onMonthChange}
            theme={calendarTheme}
            monthFormat={'MMMM yyyy'}
            current={selectedDate}
          />
        }
        <Text style={styles.subHeader}>Cumpleaños del {format(parseISO(selectedDate), "d 'de' MMMM", {locale: es})}:</Text>
        <FlatList
          data={birthdaysForSelectedDay}
          keyExtractor={(item, index) => `${item.name}-${index}`}
          renderItem={({ item }) => (
            <View style={styles.birthdayItem}>
              <Ionicons name="gift-outline" size={24} color="#0A2540" />
              <View style={{marginLeft: 15}}>
                <Text style={styles.birthdayName}>{item.name}</Text>
                <Text style={styles.birthdayType}>{item.type}</Text>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay cumpleaños este día.</Text>}
        />
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
          <Text style={styles.footerButtonText}>Volver al Panel</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const calendarTheme = {
    backgroundColor: '#f0f2f5',
    calendarBackground: '#ffffff',
    textSectionTitleColor: '#b6c1cd',
    selectedDayBackgroundColor: '#0A2540',
    selectedDayTextColor: '#ffffff',
    todayTextColor: '#FFD700',
    dayTextColor: '#2d4150',
    arrowColor: '#0A2540',
    monthTextColor: '#0A2540',
    textMonthFontWeight: 'bold',
    textDayFontSize: 16,
    textMonthFontSize: 16,
    textDayHeaderFontSize: 14
};

// --- BLOQUE DE ESTILOS AÑADIDO ---
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#ddd' },
    subHeader: { fontSize: 18, fontWeight: 'bold', color: '#333', padding: 15, paddingTop: 20 },
    birthdayItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, marginHorizontal: 15, marginVertical: 5, borderRadius: 10 },
    birthdayName: { fontSize: 16, fontWeight: 'bold', color: '#0A2540' },
    birthdayType: { fontSize: 14, color: '#555' },
    emptyText: { textAlign: 'center', color: '#777', fontStyle: 'italic', marginTop: 20, paddingHorizontal: 15 },
    footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#555', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default BirthdaysScreen;