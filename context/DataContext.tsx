import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mockData } from '../services/mockData';
import PersistentStorage from '../services/persistentStorage';

// Tipos de datos
interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: string;
  joinDate: string;
  membershipType: string;
  lastActivity: string;
  photoUrl?: string;
  birthDate?: string;
  goals?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
  };
}

interface Class {
  id: string;
  name: string;
  instructor: string;
  startTime: string;
  duration: number;
  capacity: number;
  attendeeCount: number;
  level: string;
  category: string;
  description: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  description: string;
  category?: string;
  stock?: number;
  status?: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  sentDate: Date;
  recipients: number;
  opened: number;
  clicked: number;
  status: string;
}

interface Coach {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string;
  bio: string;
  experience: number;
  certifications: string[];
  availability: string[];
}

interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  duration: string; // 'monthly', 'yearly'
  features: string[];
  popular?: boolean;
}

interface UserProgress {
  id: string;
  userId: string;
  date: string;
  weight?: number;
  measurements?: {
    chest?: number;
    waist?: number;
    hips?: number;
  };
  notes?: string;
}

interface Order {
  id: string;
  userId: string;
  items: {
    productId: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  date: string;
}

// Interface del contexto
interface DataContextData {
  // Estados de datos
  users: User[];
  classes: Class[];
  products: Product[];
  notifications: Notification[];
  coaches: any[];
  orders: any[];
  routes: any[];
  membershipPlans: any[];
  birthdays: any[];
  
  // Estados de carga
  loading: boolean;
  
  // Métodos para admin - USUARIOS
  addUser: (user: Partial<User>) => Promise<void>;
  updateUser: (id: string, user: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  
  // Métodos para admin - CLASES
  addClass: (classData: Partial<Class>) => Promise<void>;
  updateClass: (id: string, classData: Partial<Class>) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  
  // Métodos para admin - PRODUCTOS
  addProduct: (product: Partial<Product>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  
  // Métodos para admin - NOTIFICACIONES
  sendNotification: (notification: Partial<Notification>) => Promise<void>;
  
  // Métodos para usuarios - RESERVAS
  bookClass: (userId: string, classId: string, attendeeId?: string, attendeeName?: string) => Promise<void>;
  cancelBooking: (userId: string, classId: string) => Promise<void>;
  getUserBookings: (userId: string) => any[];
  isUserBookedForClass: (userId: string, classId: string) => boolean;
  getFamilyBookings: (parentUserId: string) => any[];
  getClassBookings: (classId: string) => any[]; // Nuevo método para administradores
  
  // Métodos para usuarios - COMPRAS
  purchaseProduct: (userId: string, productId: string, quantity: number) => Promise<void>;
  getUserOrders: (userId: string) => Order[];
  
  // Métodos para usuarios - PERFIL
  updateUserProfile: (userId: string, profileData: Partial<User>) => Promise<void>;
  getUserProgress: (userId: string) => UserProgress[];
  addUserProgress: (userId: string, progressData: Partial<UserProgress>) => Promise<void>;
  
  // Métodos para usuarios - MEMBRESÍAS
  upgradeMembership: (userId: string, planId: string) => Promise<void>;
  
  // Métodos para usuarios - FAMILIARES
  getFamilyMembers: (userId: string) => any[];
  addFamilyMember: (userId: string, familyMember: any) => Promise<void>;
  
  // Método para refrescar datos
  refreshData: () => Promise<void>;
  // Método para limpiar datos persistidos (útil para testing)
  clearPersistedData: () => Promise<void>;
}

const DataContext = createContext<DataContextData>({} as DataContextData);

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  // Estados para todos los datos
  const [users, setUsers] = useState<User[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [membershipPlans, setMembershipPlans] = useState<any[]>([]);
  const [birthdays, setBirthdays] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar datos iniciales
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      console.log('🚀 DataContext - Cargando datos con PersistentStorage...');
      
      // Cargar datos usando el nuevo sistema de almacenamiento
      let bookingsData = await PersistentStorage.loadBookings();
      const classesData = await PersistentStorage.loadClasses() || mockData.classes || [];
      
      // Si no hay bookings persistidos, usar los de mockData para inicializar
      if (!bookingsData || bookingsData.length === 0) {
        console.log('📋 No hay bookings persistidos, usando datos de mockData...');
        bookingsData = mockData.bookings || [];
        
        // Persistir los bookings iniciales
        if (bookingsData.length > 0) {
          await PersistentStorage.saveBookings(bookingsData);
        }
      }
      
      // Si usamos datos de mockData, recalcular attendeeCount basado en bookings
      const updatedClasses = classesData.map(cls => {
        const classBookings = bookingsData.filter(booking => booking.classId === cls.id);
        return {
          ...cls,
          attendeeCount: classBookings.length
        };
      });
      
      setUsers(mockData.adminUsers || []);
      setClasses(updatedClasses);
      setProducts(mockData.products || []);
      setCoaches(mockData.adminCoaches || []);
      setOrders(mockData.adminOrders || []);
      setRoutes(mockData.adminRoutes || []);
      setMembershipPlans(mockData.membershipPlans || []);
      setBirthdays(mockData.birthdays || []);
      setFamilyMembers(mockData.familyMembers || []);
      
      // Inicializar bookings con datos persistidos
      setBookings(bookingsData);
      console.log('📋 DataContext - Bookings cargados:', bookingsData?.map(b => ({ 
        id: b.id, 
        className: b.className, 
        attendeeName: b.attendeeName,
        userId: b.userId
      })));
      
      // Inicializar notificaciones vacías
      setNotifications([]);
      
    } catch (error) {
      console.error('Error loading initial data:', error);
      // Si hay error, usar mockData como fallback
      setUsers(mockData.adminUsers || []);
      setClasses(mockData.classes || []);
      setProducts(mockData.products || []);
      setCoaches(mockData.adminCoaches || []);
      setOrders(mockData.adminOrders || []);
      setRoutes(mockData.adminRoutes || []);
      setMembershipPlans(mockData.membershipPlans || []);
      setBirthdays(mockData.birthdays || []);
      setFamilyMembers(mockData.familyMembers || []);
      setBookings(mockData.bookings || []);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  // MÉTODOS PARA USUARIOS
  const addUser = async (user: Partial<User>) => {
    const newUser: User = {
      id: Date.now().toString(),
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      status: user.status || 'active',
      joinDate: new Date().toISOString(),
      membershipType: user.membershipType || 'Basic',
      lastActivity: new Date().toISOString(),
      ...user
    };
    
    setUsers(prev => [...prev, newUser]);
  };

  const updateUser = async (id: string, userData: Partial<User>) => {
    setUsers(prev => prev.map(user => 
      user.id === id ? { ...user, ...userData } : user
    ));
  };

  const deleteUser = async (id: string) => {
    setUsers(prev => prev.filter(user => user.id !== id));
  };

  // MÉTODOS PARA CLASES
  const addClass = async (classData: Partial<Class>) => {
    const newClass: Class = {
      id: Date.now().toString(),
      name: classData.name || '',
      instructor: classData.instructor || '',
      startTime: classData.startTime || new Date().toISOString(),
      duration: classData.duration || 60,
      capacity: classData.capacity || 10,
      attendeeCount: 0,
      level: classData.level || 'Principiante',
      category: classData.category || 'General',
      description: classData.description || '',
      ...classData
    };
    
    setClasses(prev => [...prev, newClass]);
  };

  const updateClass = async (id: string, classData: Partial<Class>) => {
    setClasses(prev => prev.map(cls => 
      cls.id === id ? { ...cls, ...classData } : cls
    ));
  };

  const deleteClass = async (id: string) => {
    setClasses(prev => prev.filter(cls => cls.id !== id));
  };

  // MÉTODOS PARA PRODUCTOS
  const addProduct = async (product: Partial<Product>) => {
    const newProduct: Product = {
      id: Date.now().toString(),
      name: product.name || '',
      price: product.price || 0,
      imageUrl: product.imageUrl || '',
      description: product.description || '',
      category: product.category || 'General',
      stock: product.stock || 0,
      status: product.status || 'active',
      ...product
    };
    
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    setProducts(prev => prev.map(product => 
      product.id === id ? { ...product, ...productData } : product
    ));
  };

  const deleteProduct = async (id: string) => {
    setProducts(prev => prev.filter(product => product.id !== id));
  };

  // MÉTODOS PARA NOTIFICACIONES
  const sendNotification = async (notificationData: Partial<Notification>) => {
    const newNotification: Notification = {
      id: Date.now().toString(),
      title: notificationData.title || '',
      message: notificationData.message || '',
      type: notificationData.type || 'info',
      sentDate: new Date(),
      recipients: notificationData.recipients || 0,
      opened: 0,
      clicked: 0,
      status: 'sent',
      ...notificationData
    };
    
    setNotifications(prev => [newNotification, ...prev]);
  };

  // MÉTODOS PARA USUARIOS - RESERVAS (Simplificado estilo Firebase)
  const bookClass = async (userId: string, classId: string, attendeeId?: string, attendeeName?: string) => {
    console.log('🎯 DataContext.bookClass - Iniciando reserva:', { userId, classId, attendeeId, attendeeName });
    
    try {
      // Validar disponibilidad de la clase
      const classData = classes.find(cls => cls.id === classId);
      if (!classData) {
        throw new Error('Clase no encontrada');
      }
      
      if (classData.attendeeCount >= classData.capacity) {
        throw new Error('La clase ya está llena');
      }
      
      // Mapeo de ID: AuthContext 'user1' debe mapearse a 'mock-user-123' 
      const mappedUserId = userId === 'user1' ? 'mock-user-123' : userId;
      
      // Determinar quien asiste y quien reserva (estructura original Firebase)
      const actualUserId = attendeeId || mappedUserId; // Quien asiste
      const parentUserId = mappedUserId; // Quien hace la reserva (siempre el usuario logueado mapeado)
      const finalAttendeeName = attendeeName || (attendeeId ? attendeeName : 'Yo');
      
      // Verificar si ya existe una reserva para esta clase y usuario específico
      const existingBooking = bookings.find(booking => 
        booking.classId === classId && booking.userId === actualUserId
      );
      
      if (existingBooking) {
        throw new Error(`${finalAttendeeName} ya tiene una reserva para esta clase`);
      }
      
      // Crear nueva reserva con estructura original Firebase
      const bookingId = Date.now().toString();
      const newBooking = {
        id: bookingId,
        userId: actualUserId, // Quien asiste
        parentUserId: parentUserId, // Quien hizo la reserva
        classId,
        name: classData.name,
        className: classData.name,
        userName: attendeeId ? `${finalAttendeeName} (${attendeeId === userId ? 'Yo' : 'Hijo/a'})` : 'Yo',
        attendeeName: finalAttendeeName,
        instructor: classData.instructor,
        startTime: classData.startTime,
        duration: classData.duration,
        bookingDate: new Date().toISOString(),
        status: 'confirmed',
        collectionPath: attendeeId && attendeeId !== userId 
          ? `users/${parentUserId}/children/${actualUserId}/bookings/${bookingId}`
          : `users/${parentUserId}/bookings/${bookingId}`
      };
      
      console.log('💾 DataContext.bookClass - Nueva reserva creada:', newBooking);
      
      // Usar operación atómica del PersistentStorage
      const updatedClasses = classes.map(cls => 
        cls.id === classId 
          ? { ...cls, attendeeCount: cls.attendeeCount + 1 }
          : cls
      );
      
      const result = await PersistentStorage.atomicBookClass(newBooking, updatedClasses);
      
      // Aplicar cambios en memoria
      setBookings(result.bookings);
      setClasses(result.classes);
      
      console.log(`✅ ${finalAttendeeName} reservó la clase ${classData.name}`);
      
    } catch (error) {
      console.error('❌ Error en bookClass:', error);
      throw error;
    }
  };

  const cancelBooking = async (userId: string, classId: string) => {
    console.log('🗑️ DataContext.cancelBooking - Iniciando cancelación:', { userId, classId });
    
    try {
      // Mapeo de ID: AuthContext 'user1' debe mapearse a 'mock-user-123'
      const mappedUserId = userId === 'user1' ? 'mock-user-123' : userId;
      
      // Buscar la reserva a cancelar - buscar reservas donde parentUserId coincida (quien puede cancelar)
      const bookingToCancel = bookings.find(booking => 
        booking.classId === classId && booking.parentUserId === mappedUserId
      );
      
      if (!bookingToCancel) {
        console.log('🗑️ Reservas disponibles:', bookings.map(b => ({ 
          id: b.id, 
          userId: b.userId, 
          parentUserId: b.parentUserId, 
          classId: b.classId,
          attendeeName: b.attendeeName 
        })));
        throw new Error('No se encontró la reserva para cancelar');
      }
      
      console.log('🔍 DataContext.cancelBooking - Reserva encontrada:', bookingToCancel);
      
      // Usar operación atómica del PersistentStorage con el userId de quien asiste (no quien cancela)
      const updatedClasses = classes.map(cls => 
        cls.id === classId && cls.attendeeCount > 0
          ? { ...cls, attendeeCount: cls.attendeeCount - 1 }
          : cls
      );
      
      const result = await PersistentStorage.atomicCancelBooking(bookingToCancel.userId, classId, updatedClasses);
      
      // Aplicar cambios en memoria
      setBookings(result.bookings);
      setClasses(result.classes);
      
      console.log(`✅ Reserva cancelada: ${bookingToCancel.attendeeName} para clase ${bookingToCancel.className}`);
      
    } catch (error) {
      console.error('❌ Error en cancelBooking:', error);
      throw error;
    }
  };
  
  const getUserBookings = (userId: string) => {
    return bookings.filter(booking => booking.userId === userId);
  };
  
  const isUserBookedForClass = (userId: string, classId: string) => {
    // Mapeo de ID: AuthContext 'user1' debe mapearse a 'mock-user-123'
    const mappedUserId = userId === 'user1' ? 'mock-user-123' : userId;
    
    // Verificar si el usuario tiene alguna reserva para esta clase (él o sus hijos)
    return bookings.some(booking => 
      booking.classId === classId && booking.parentUserId === mappedUserId
    );
  };
  
  const getFamilyBookings = (parentUserId: string) => {
    console.log('🔍 getFamilyBookings - Buscando reservas familiares para:', parentUserId);
    
    // Mapeo de ID: AuthContext 'user1' debe mapearse a 'mock-user-123'
    const mappedUserId = parentUserId === 'user1' ? 'mock-user-123' : parentUserId;
    
    console.log('🔍 getFamilyBookings - Bookings en estado actual:', bookings.map(b => ({
      id: b.id,
      userId: b.userId,
      parentUserId: b.parentUserId,
      className: b.className,
      attendeeName: b.attendeeName
    })));
    
    // Buscar todas las reservas donde parentUserId coincida (estructura Firebase original)
    const userBookings = bookings.filter(booking => {
      const match = booking.parentUserId === mappedUserId;
      console.log(`🔍 Evaluando reserva ${booking.id}: booking.parentUserId=${booking.parentUserId}, mappedUserId=${mappedUserId}, match=${match}`);
      return match;
    });
    
    console.log('📋 getFamilyBookings - Reservas encontradas:', userBookings.map(b => ({
      id: b.id,
      attendeeName: b.attendeeName,
      className: b.className,
      userId: b.userId,
      parentUserId: b.parentUserId
    })));
    
    // Ordenar por fecha de inicio
    return userBookings.sort((a, b) => {
      const dateA = typeof a.startTime === 'string' ? new Date(a.startTime) : a.startTime;
      const dateB = typeof b.startTime === 'string' ? new Date(b.startTime) : b.startTime;
      return dateA.getTime() - dateB.getTime();
    });
  };
  
  const getClassBookings = (classId: string) => {
    console.log('🎯 getClassBookings - Buscando reservas para clase:', classId);
    console.log('📋 getClassBookings - Todas las reservas disponibles:', bookings);
    
    const classBookings = bookings.filter(booking => booking.classId === classId);
    console.log('✅ getClassBookings - Reservas encontradas:', classBookings);
    
    return classBookings;
  };

  // MÉTODOS PARA USUARIOS - COMPRAS
  const purchaseProduct = async (userId: string, productId: string, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    const newOrder: Order = {
      id: Date.now().toString(),
      userId,
      items: [{
        productId,
        quantity,
        price: product.price
      }],
      total: product.price * quantity,
      status: 'completed',
      date: new Date().toISOString()
    };

    setOrders(prev => [...prev, newOrder]);
    console.log(`Usuario ${userId} compró ${quantity} unidades del producto ${productId}`);
  };

  const getUserOrders = (userId: string): Order[] => {
    return orders.filter(order => order.userId === userId);
  };

  // MÉTODOS PARA USUARIOS - PERFIL
  const updateUserProfile = async (userId: string, profileData: Partial<User>) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, ...profileData } : user
    ));
    console.log(`Perfil del usuario ${userId} actualizado`);
  };

  const getUserProgress = (userId: string): UserProgress[] => {
    // Por ahora retornamos un array vacío, en Firebase esto vendría de una subcolección
    return [];
  };

  const addUserProgress = async (userId: string, progressData: Partial<UserProgress>) => {
    const newProgress: UserProgress = {
      id: Date.now().toString(),
      userId,
      date: new Date().toISOString(),
      ...progressData
    };
    // En una implementación real, esto se guardaría en una subcolección del usuario
    console.log(`Progreso añadido para usuario ${userId}:`, newProgress);
  };

  // MÉTODOS PARA USUARIOS - MEMBRESÍAS
  const upgradeMembership = async (userId: string, planId: string) => {
    const plan = membershipPlans.find(p => p.id === planId);
    if (!plan) {
      throw new Error('Plan de membresía no encontrado');
    }

    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, membershipType: plan.name } : user
    ));
    console.log(`Usuario ${userId} actualizó su membresía a ${plan.name}`);
  };

  // MÉTODOS PARA USUARIOS - FAMILIARES
  const getFamilyMembers = (userId: string) => {
    // Mapeo dinámico de IDs entre authContext y mockData
    console.log('👨‍👩‍👧‍👦 getFamilyMembers - Buscando familiares para userId:', userId);
    
    // Mapeo de ID: AuthContext 'user1' debe mapearse a 'mock-user-123'
    const mappedUserId = userId === 'user1' ? 'mock-user-123' : userId;
    
    // Buscar familiares con el ID mapeado
    const localFamilyMembers = familyMembers.filter(member => member.parentId === mappedUserId);
    
    console.log(`✅ getFamilyMembers - Mapeando '${userId}' -> '${mappedUserId}', encontrados ${localFamilyMembers.length} familiares:`, localFamilyMembers);
    
    return localFamilyMembers;
  };
  
  const addFamilyMember = async (userId: string, familyMember: any) => {
    console.log('👨‍👩‍👧‍👦 addFamilyMember - Agregando familiar:', { userId, familyMember });
    
    // Mapeo de ID: AuthContext 'user1' debe mapearse a 'mock-user-123'
    const mappedUserId = userId === 'user1' ? 'mock-user-123' : userId;
    
    // Crear el nuevo familiar con el parentId mapeado
    const newFamilyMember = {
      ...familyMember,
      parentId: mappedUserId,
      age: familyMember.birthDate ? calculateAgeFromDate(familyMember.birthDate) : null
    };
    
    // Agregar a la lista local de familiares
    const updatedFamilyMembers = [...familyMembers, newFamilyMember];
    setFamilyMembers(updatedFamilyMembers);
    
    // Persistir en AsyncStorage
    await AsyncStorage.setItem('familyMembers', JSON.stringify(updatedFamilyMembers));
    
    console.log('✅ addFamilyMember - Familiar agregado exitosamente:', newFamilyMember);
  };
  
  // Función auxiliar para calcular edad
  const calculateAgeFromDate = (birthDate: Date) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const refreshData = async () => {
    await loadInitialData();
  };
  
  const clearPersistedData = async () => {
    try {
      await PersistentStorage.clearAllData();
      console.log('🗑️ Datos persistidos limpiados');
      // Recargar con datos originales de mockData
      await loadInitialData();
    } catch (error) {
      console.error('Error limpiando datos persistidos:', error);
    }
  };

  const value: DataContextData = {
    // Estados
    users,
    classes,
    products,
    notifications,
    coaches,
    orders,
    routes,
    membershipPlans,
    birthdays,
    loading,
    
    // Métodos admin
    addUser,
    updateUser,
    deleteUser,
    addClass,
    updateClass,
    deleteClass,
    addProduct,
    updateProduct,
    deleteProduct,
    sendNotification,
    
    // Métodos usuario
    bookClass,
    cancelBooking,
    getUserBookings,
    isUserBookedForClass,
    getFamilyBookings,
    purchaseProduct,
    getUserOrders,
    updateUserProfile,
    getUserProgress,
    addUserProgress,
    upgradeMembership,
    getFamilyMembers,
    addFamilyMember,
    getClassBookings,
    refreshData,
    clearPersistedData
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

// Hook personalizado para usar el contexto
export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData debe usarse dentro de un DataProvider');
  }
  return context;
};

export default DataContext;
