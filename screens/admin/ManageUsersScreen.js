import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ManageUsersScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const subscriber = firestore()
      .collection('users')
      .onSnapshot(querySnapshot => {
        const usersList = [];
        querySnapshot.forEach(doc => {
          usersList.push({ ...doc.data(), id: doc.id });
        });
        setUsers(usersList);
        setFilteredUsers(usersList); // Inicialmente, la lista filtrada es igual a la completa
        setLoading(false);
      });
    return () => subscriber();
  }, []);

  const handleSearch = (text) => {
    setSearch(text);
    if (text) {
      const newData = users.filter(item => {
        const itemData = item.fullName ? item.fullName.toUpperCase() : ''.toUpperCase();
        const textData = text.toUpperCase();
        return itemData.indexOf(textData) > -1;
      });
      setFilteredUsers(newData);
    } else {
      setFilteredUsers(users);
    }
  };

  const renderItem = ({ item }) => (
        <TouchableOpacity 
          style={styles.userItem}
          onPress={() => navigation.navigate('AdminUserDetail', { userId: item.id })}
        >
          <Ionicons name="person-circle-outline" size={40} color="#0A2540" style={styles.userIcon} />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{item.fullName}</Text>
            <Text style={styles.userEmail}>{item.email}</Text>
          </View>
          <Text style={[styles.userRole, { color: item.role === 'admin' ? '#FFD700' : '#555' }]}>
            {item.role || 'customer'}
          </Text>
        </TouchableOpacity>
      );

  if (loading) return <ActivityIndicator size="large" color="#0A2540" style={styles.loader} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Gestionar Usuarios</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={handleSearch}
            placeholder="Buscar por nombre..."
            placeholderTextColor="#888"
          />
        </View>
        <FlatList
          data={filteredUsers}
          renderItem={renderItem}
          keyExtractor={item => item.id}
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

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    content: { flex: 1 },
    loader: { flex: 1, justifyContent: 'center' },
    header: { fontSize: 28, fontWeight: 'bold', color: '#0A2540', textAlign: 'center', padding: 20 },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 10, margin: 15, paddingHorizontal: 10, borderWidth: 1, borderColor: '#ddd' },
    searchIcon: { marginRight: 10 },
    searchInput: { flex: 1, height: 40, fontSize: 16, color: '#333' },
    userItem: { flexDirection: 'row', backgroundColor: 'white', padding: 15, marginHorizontal: 15, marginVertical: 8, borderRadius: 10, alignItems: 'center', elevation: 2 },
    userIcon: { marginRight: 15 },
    userInfo: { flex: 1 },
    userName: { fontSize: 16, fontWeight: 'bold', color: '#0A2540' },
    userEmail: { fontSize: 14, color: '#555' },
    userRole: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
    footer: { padding: 15, backgroundColor: '#f0f2f5', borderTopWidth: 1, borderTopColor: '#ddd' },
    footerButton: { backgroundColor: '#1E3A5F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
    footerButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});

export default ManageUsersScreen;