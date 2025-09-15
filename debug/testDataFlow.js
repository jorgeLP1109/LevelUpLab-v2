/**
 * Script de debug para probar el flujo completo de reservas
 * Este archivo puede ser usado para verificar el funcionamiento correcto del DataContext
 */

console.log(`
🧪 DEBUG - FLUJO DE DATOS DE RESERVAS
=====================================

📋 Pasos para verificar el funcionamiento correcto:

1. 🏠 Panel Usuario:
   - Navegar a "Reservar Clase"
   - Seleccionar una clase disponible
   - Presionar "Reservar"
   - Verificar que se incrementa el contador de asistentes
   - Navegar a "Mis Clases" 
   - Verificar que aparece la nueva reserva

2. 🔄 Navegación:
   - Cambiar entre pestañas
   - Verificar que los datos se mantienen sincronizados
   - Los contadores deben coincidir entre pantallas

3. ❌ Cancelación:
   - En "Mis Clases", presionar el ícono de basura
   - Confirmar cancelación
   - Verificar que desaparece de la lista
   - Verificar que se decrementa el contador de asistentes

4. 👨‍💼 Panel Administrador:
   - Navegar al panel de admin
   - Ir a "Gestionar Clases"
   - Verificar que los contadores de cupos reflejan las reservas actuales
   - Los indicadores de estado (vacío/parcial/lleno) deben ser correctos

5. 📱 Persistencia:
   - Cerrar y reabrir la aplicación
   - Verificar que las reservas persisten
   - Los datos deben cargarse desde AsyncStorage

⚠️ PROBLEMAS CONOCIDOS RESUELTOS:
- ✅ Mapeo de IDs entre AuthContext y mockData
- ✅ Sincronización entre pantallas
- ✅ Persistencia con AsyncStorage
- ✅ Refresh automático en focus
- ✅ Validación de duplicados
- ✅ Manejo robusto de errores

🔧 FUNCIONES DE DEBUG DISPONIBLES:
- DataContext.clearPersistedData() - Limpia datos guardados
- DataContext.refreshData() - Fuerza refresh de datos
- console logs detallados en cada operación

📊 MÉTRICAS A OBSERVAR:
- Tiempo de carga de pantallas
- Sincronización de contadores
- Consistencia entre usuario y admin
- Persistencia entre sesiones
`);

export const debugHelpers = {
  // Función para limpiar datos de prueba
  clearTestData: () => {
    console.log('🗑️ Limpiando datos de prueba...');
    // Esta función se puede llamar desde el contexto de datos
  },
  
  // Función para verificar estado
  checkDataConsistency: (dataContext) => {
    const { classes, bookings } = dataContext;
    console.log('🔍 Verificando consistencia de datos...');
    
    classes.forEach(cls => {
      const classBookings = bookings.filter(booking => booking.classId === cls.id);
      if (classBookings.length !== cls.attendeeCount) {
        console.warn(`⚠️ INCONSISTENCIA: Clase ${cls.name} - Bookings: ${classBookings.length}, Contador: ${cls.attendeeCount}`);
      } else {
        console.log(`✅ Clase ${cls.name} - Datos consistentes`);
      }
    });
  },
  
  // Función para mostrar estadísticas
  showStats: (dataContext) => {
    const { classes, bookings } = dataContext;
    console.log(`
📊 ESTADÍSTICAS ACTUALES:
- Total clases: ${classes.length}
- Total reservas: ${bookings.length}
- Clases con reservas: ${classes.filter(c => c.attendeeCount > 0).length}
- Clases llenas: ${classes.filter(c => c.attendeeCount >= c.capacity).length}
    `);
  }
};
