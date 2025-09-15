import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, FlatList, Dimensions, TouchableOpacity, ScrollView } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { LineChart } from 'react-native-chart-kit';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ProgressScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState([]);
  const currentUser = auth().currentUser;

  useEffect(() => {
    if (!currentUser) return;
    const subscriber = firestore().collection('users').doc(currentUser.uid).collection('progressEntries').orderBy('date', 'asc').onSnapshot(querySnapshot => {
      const entries = [];
      querySnapshot.forEach(documentSnapshot => {
        entries.push({ ...documentSnapshot.data(), id: documentSnapshot.id });
      });
      setProgressData(entries);
      setLoading(false);
    });
    return () => subscriber();
  }, [currentUser]);

  const chartData = {
    labels: progressData.map(entry => format(entry.date.toDate(), 'dd MMM', { locale: es })),
    datasets: [{ data: progressData.map(entry => entry.weight || 0), color: (opacity = 1) => `rgba(255, 215, 0, ${opacity})`, strokeWidth: 2 }],
    legend: ["Historial de Peso (kg)"],
  };

  const renderProgressItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <Text style={styles.itemDate}>{format(item.date.toDate(), "d 'de' MMMM, yyyy", { locale: es })}</Text>
      <View style={styles.itemMetrics}>
        <Text style={styles.itemText}>Peso: {item.weight ? `${item.weight} kg` : 'N/A'}</Text>
        <Text style={styles.itemText}>% Grasa: {item.bodyFat ? `${item.bodyFat}%` : 'N/A'}</Text>
      </View>
    </View>
  );

  if (loading) {
    return <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Mis Estadísticas</Text>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {progressData.length > 1 ? (
            <LineChart data={chartData} width={Dimensions.get('window').width - 30} height={220} chartConfig={chartConfig} bezier style={styles.chart}/>
          ) : (
            <View style={styles.chartPlaceholder}><Text style={styles.emptyText}>Necesitas al menos dos registros para ver un gráfico.</Text></View>
          )}
          <Text style={styles.subHeader}>Historial de Registros</Text>
          <FlatList data={[...progressData].reverse()} renderItem={renderProgressItem} keyExtractor={item => item.id} scrollEnabled={false} ListEmptyComponent={<Text style={styles.emptyText}>Aún no has registrado tu progreso.</Text>}/>
        </ScrollView>
      </View>
      <View style={styles.footer}>
          <TouchableOpacity style={styles.footerButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back-circle-outline" size={22} color="white" />
            <Text style={styles.footerButtonText}>Volver al Perfil</Text>
          </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const chartConfig = {
    backgroundColor: '#1E3A5F', backgroundGradientFrom: '#0A2540', backgroundGradientTo: '#1E3A5F', decimalPlaces: 1, color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`, labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`, propsForDots: { r: '6', strokeWidth: '2', stroke: '#FFD700' },
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0A2540' },
    content: { flex: 1 },
    loader: { flex: 1, justifyContent: 'center', backgroundColor: '#0A2540' },
    header: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', padding: 20 },
    scrollContent: { alignItems: 'center', paddingBottom: 20 },
    subHeader: { fontSize: 20, fontWeight: 'bold', color: 'white', marginTop: 30, marginBottom: 10 },
    chart: { marginVertical: 8, borderRadius: 16 },
    chartPlaceholder: { height: 220, justifyContent: 'center', alignItems: 'center', width: Dimensions.get('window').width - 30, backgroundColor: '#1E3A5F', borderRadius: 16, padding: 20 },
    itemContainer: { backgroundColor: '#1E3A5F', borderRadius: 8, padding: 15, marginVertical: 5, width: Dimensions.get('window').width - 40 },
    itemDate: { color: '#FFD700', fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
    itemMetrics: { flexDirection: 'row', justifyContent: 'space-between' },
    itemText: { color: 'white', fontSize: 16 },
    emptyText: { color: '#ccc', textAlign: 'center', fontStyle: 'italic', padding: 20 },
    footer: { padding: 15, backgroundColor: '#0A2540', borderTopWidth: 1, borderTopColor: '#1E3A5F' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ProgressScreen;