import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Servicio de almacenamiento persistente que simula el comportamiento de Firebase
 * Mantiene los datos entre sesiones de la aplicación
 */

const STORAGE_KEYS = {
  BOOKINGS: '@LevelUpLab_bookings',
  CLASSES: '@LevelUpLab_classes',
  FAMILY_MEMBERS: '@LevelUpLab_familyMembers',
  USER_DATA: '@LevelUpLab_userData'
};

class PersistentStorage {
  
  // Guardar bookings con respaldo
  async saveBookings(bookings) {
    try {
      const dataToStore = {
        data: bookings,
        timestamp: new Date().toISOString(),
        version: '1.0'
      };
      
      await AsyncStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(dataToStore));
      console.log('💾 PersistentStorage - Bookings guardados exitosamente:', bookings.length);
      return true;
    } catch (error) {
      console.error('❌ Error guardando bookings:', error);
      return false;
    }
  }

  // Cargar bookings con validación
  async loadBookings() {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (!storedData) {
        console.log('📋 PersistentStorage - No hay bookings almacenados');
        return [];
      }

      const parsedData = JSON.parse(storedData);
      
      // Validar estructura
      if (parsedData && parsedData.data && Array.isArray(parsedData.data)) {
        console.log('📋 PersistentStorage - Bookings cargados:', parsedData.data.length);
        return parsedData.data;
      }
      
      console.log('⚠️ PersistentStorage - Datos de bookings inválidos, retornando array vacío');
      return [];
    } catch (error) {
      console.error('❌ Error cargando bookings:', error);
      return [];
    }
  }

  // Guardar clases
  async saveClasses(classes) {
    try {
      const dataToStore = {
        data: classes,
        timestamp: new Date().toISOString(),
        version: '1.0'
      };
      
      await AsyncStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(dataToStore));
      console.log('💾 PersistentStorage - Clases guardadas exitosamente:', classes.length);
      return true;
    } catch (error) {
      console.error('❌ Error guardando clases:', error);
      return false;
    }
  }

  // Cargar clases
  async loadClasses() {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEYS.CLASSES);
      if (!storedData) {
        console.log('🎯 PersistentStorage - No hay clases almacenadas');
        return null; // null indica que deben usarse datos mock
      }

      const parsedData = JSON.parse(storedData);
      
      if (parsedData && parsedData.data && Array.isArray(parsedData.data)) {
        console.log('🎯 PersistentStorage - Clases cargadas:', parsedData.data.length);
        return parsedData.data;
      }
      
      return null;
    } catch (error) {
      console.error('❌ Error cargando clases:', error);
      return null;
    }
  }

  // Operación atómica: reservar clase
  async atomicBookClass(booking, updatedClasses) {
    try {
      console.log('⚛️ PersistentStorage - Iniciando operación atómica de reserva');
      
      // Cargar bookings actuales
      const currentBookings = await this.loadBookings();
      
      // Verificar duplicados
      const existingBooking = currentBookings.find(b => 
        b.userId === booking.userId && b.classId === booking.classId
      );
      
      if (existingBooking) {
        throw new Error('Ya existe una reserva para esta clase y usuario');
      }
      
      // Agregar nueva reserva
      const newBookings = [...currentBookings, booking];
      
      // Guardar ambos datos de forma atómica
      const [bookingsSuccess, classesSuccess] = await Promise.all([
        this.saveBookings(newBookings),
        this.saveClasses(updatedClasses)
      ]);
      
      if (!bookingsSuccess || !classesSuccess) {
        throw new Error('Error en operación atómica');
      }
      
      console.log('✅ PersistentStorage - Operación atómica completada exitosamente');
      return { bookings: newBookings, classes: updatedClasses };
      
    } catch (error) {
      console.error('❌ Error en operación atómica de reserva:', error);
      throw error;
    }
  }

  // Operación atómica: cancelar reserva
  async atomicCancelBooking(userId, classId, updatedClasses) {
    try {
      console.log('⚛️ PersistentStorage - Iniciando operación atómica de cancelación');
      
      // Cargar bookings actuales
      const currentBookings = await this.loadBookings();
      
      // Encontrar reserva a cancelar
      const bookingIndex = currentBookings.findIndex(b => 
        b.userId === userId && b.classId === classId
      );
      
      if (bookingIndex === -1) {
        throw new Error('No se encontró la reserva para cancelar');
      }
      
      // Remover reserva
      const newBookings = currentBookings.filter((_, index) => index !== bookingIndex);
      
      // Guardar ambos datos de forma atómica
      const [bookingsSuccess, classesSuccess] = await Promise.all([
        this.saveBookings(newBookings),
        this.saveClasses(updatedClasses)
      ]);
      
      if (!bookingsSuccess || !classesSuccess) {
        throw new Error('Error en operación atómica');
      }
      
      console.log('✅ PersistentStorage - Operación atómica de cancelación completada');
      return { bookings: newBookings, classes: updatedClasses };
      
    } catch (error) {
      console.error('❌ Error en operación atómica de cancelación:', error);
      throw error;
    }
  }

  // Limpiar todos los datos
  async clearAllData() {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.BOOKINGS),
        AsyncStorage.removeItem(STORAGE_KEYS.CLASSES),
        AsyncStorage.removeItem(STORAGE_KEYS.FAMILY_MEMBERS),
        AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA)
      ]);
      
      console.log('🗑️ PersistentStorage - Todos los datos limpiados');
      return true;
    } catch (error) {
      console.error('❌ Error limpiando datos:', error);
      return false;
    }
  }

  // Obtener información de almacenamiento
  async getStorageInfo() {
    try {
      const bookings = await this.loadBookings();
      const classes = await this.loadClasses();
      
      return {
        bookingsCount: bookings.length,
        classesCount: classes ? classes.length : 0,
        hasPersistedData: bookings.length > 0 || classes !== null
      };
    } catch (error) {
      console.error('❌ Error obteniendo info de almacenamiento:', error);
      return {
        bookingsCount: 0,
        classesCount: 0,
        hasPersistedData: false
      };
    }
  }
}

// Exportar instancia singleton
export default new PersistentStorage();
