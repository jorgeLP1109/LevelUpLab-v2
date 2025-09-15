// Usuarios predefinidos con roles
const mockUsers = {
  'user@example.com': {
    uid: 'mock-user-123',
    email: 'user@example.com',
    displayName: 'Usuario Demo',
    role: 'customer'
  },
  'admin@leveluplab.com': {
    uid: 'mock-admin-456',
    email: 'admin@leveluplab.com',
    displayName: 'Admin Demo',
    role: 'admin'
  }
};

// Servicio de datos simulados para reemplazar Firebase temporalmente
export const mockAuthService = {
  currentUser: null,
  listeners: [],
  
  // Simulamos login con verificación de usuarios predefinidos
  signInWithEmailAndPassword: async (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const predefinedUser = mockUsers[email];
        if (predefinedUser && password) {
          mockAuthService.currentUser = predefinedUser;
          // Notificar a todos los listeners
          mockAuthService.listeners.forEach(callback => callback(predefinedUser));
          resolve({ user: predefinedUser });
        } else if (email && password) {
          // Usuario genérico si no está predefinido
          const user = {
            uid: 'mock-user-' + Date.now(),
            email: email,
            displayName: email.split('@')[0],
            role: 'customer'
          };
          mockAuthService.currentUser = user;
          mockAuthService.listeners.forEach(callback => callback(user));
          resolve({ user });
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 1000);
    });
  },

  // Simulamos registro
  createUserWithEmailAndPassword: async (email, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = {
          uid: 'mock-user-' + Date.now(),
          email: email,
          displayName: email.split('@')[0],
          role: 'customer'
        };
        mockAuthService.currentUser = user;
        // Notificar a todos los listeners
        mockAuthService.listeners.forEach(callback => callback(user));
        resolve({ user });
      }, 1000);
    });
  },

  // Simulamos logout
  signOut: async () => {
    mockAuthService.currentUser = null;
    // Notificar a todos los listeners
    mockAuthService.listeners.forEach(callback => callback(null));
    return Promise.resolve();
  },

  // Simulamos listener de estado de auth
  onAuthStateChanged: (callback) => {
    // Ejecutar inmediatamente con el estado actual
    setTimeout(() => callback(mockAuthService.currentUser), 100);
    // Agregar a la lista de listeners
    mockAuthService.listeners.push(callback);
    
    // Retornar función para desuscribirse
    return () => {
      const index = mockAuthService.listeners.indexOf(callback);
      if (index > -1) {
        mockAuthService.listeners.splice(index, 1);
      }
    };
  }
};

// Datos simulados unificados
export const mockData = {
  classes: [
  {
    id: '1',
    name: 'Yoga Matutino',
    instructor: 'Ana García',
    startTime: '2025-08-15T08:00:00.000Z',
    duration: 60,
    capacity: 15,
    attendeeCount: 8,
    level: 'Principiante',
    category: 'Bienestar',
    description: 'Clase de yoga para empezar el día con energía y relajación'
  },
  {
    id: '2',
    name: 'CrossFit Intensivo',
    instructor: 'Miguel Santos',
    startTime: '2025-08-15T18:00:00.000Z',
    duration: 45,
    capacity: 12,
    attendeeCount: 10,
    level: 'Avanzado',
    category: 'Fuerza',
    description: 'Entrenamiento funcional de alta intensidad para mejorar fuerza y resistencia'
  },
  {
    id: '3',
    name: 'Pilates',
    instructor: 'Sofia López',
    startTime: '2025-08-16T10:00:00.000Z',
    duration: 50,
    capacity: 10,
    attendeeCount: 6,
    level: 'Intermedio',
    category: 'Flexibilidad',
    description: 'Fortalecimiento del core y mejora de la flexibilidad'
  },
  {
    id: '4',
    name: 'Aqua Aeróbicos',
    instructor: 'Carlos Mendez',
    startTime: '2025-08-16T16:00:00.000Z',
    duration: 45,
    capacity: 20,
    attendeeCount: 12,
    level: 'Principiante',
    category: 'Cardio',
    description: 'Ejercicios cardiovasculares de bajo impacto en el agua'
  },
  {
    id: '5',
    name: 'Zumba',
    instructor: 'María Fernández',
    startTime: '2025-08-17T19:00:00.000Z',
    duration: 60,
    capacity: 25,
    attendeeCount: 18,
    level: 'Intermedio',
    category: 'Baile',
    description: 'Baile fitness lleno de energía y diversión'
  },
  {
    id: '6',
    name: 'HIIT Morning',
    instructor: 'Diego Ruiz',
    startTime: '2025-08-18T07:00:00.000Z',
    duration: 30,
    capacity: 15,
    attendeeCount: 15,
    level: 'Intermedio',
    category: 'Cardio',
    description: 'Entrenamiento de intervalos de alta intensidad'
  }
  ],

  bookings: [
    {
      id: 'booking1',
      classId: '1',
      userId: 'mock-user-123', // Quien asiste
      parentUserId: 'mock-user-123', // Quien hizo la reserva
      userName: 'Yo',
      className: 'Yoga Matutino',
      name: 'Yoga Matutino', // Para compatibilidad
      instructor: 'Ana García',
      startTime: '2025-08-15T08:00:00.000Z',
      attendeeName: 'Yo',
      bookingDate: '2025-08-10T10:30:00.000Z',
      collectionPath: 'users/mock-user-123/bookings/booking1',
      status: 'confirmed',
      duration: 60
    },
    {
      id: 'booking2',
      classId: '3',
      userId: 'child1', // Quien asiste (la hija)
      parentUserId: 'mock-user-123', // Quien hizo la reserva (el padre)
      userName: 'María (Hija)',
      className: 'Pilates',
      name: 'Pilates', // Para compatibilidad
      instructor: 'Sofia López',
      startTime: '2025-08-16T10:00:00.000Z',
      attendeeName: 'María',
      bookingDate: '2025-08-11T15:20:00.000Z',
      collectionPath: 'users/mock-user-123/children/child1/bookings/booking2',
      status: 'confirmed',
      duration: 50
    }
  ],

  familyMembers: [
    {
      id: 'child1',
      name: 'María',
      age: 16,
      parentId: 'mock-user-123'
    },
    {
      id: 'child2',
      name: 'Carlos',
      age: 12,
      parentId: 'mock-user-123'
    }
  ],

  coaches: [
  {
    id: '1',
    name: 'Ana García',
    specialty: 'Yoga y Meditación',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    experience: '5 años',
    description: 'Especialista en Hatha y Vinyasa Yoga',
    bio: 'Soy una apasionada del yoga y la meditación con más de 5 años de experiencia. Mi objetivo es ayudarte a encontrar el equilibrio entre mente y cuerpo a través de prácticas conscientes y transformadoras.'
  },
  {
    id: '2',
    name: 'Miguel Santos',
    specialty: 'CrossFit y Funcional',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    experience: '7 años',
    description: 'Entrenador certificado en CrossFit Level 2',
    bio: 'Especialista en entrenamiento funcional y CrossFit. He entrenado atletas de diferentes niveles durante 7 años, ayudándolos a superar sus límites y alcanzar sus metas de fuerza y resistencia.'
  },
  {
    id: '3',
    name: 'Sofia López',
    specialty: 'Pilates y Stretching',
    photoUrl: 'https://images.unsplash.com/photo-1494790108755-2616b9e83c77?w=150&h=150&fit=crop&crop=face',
    experience: '6 años',
    description: 'Instructora certificada en Pilates Clásico',
    bio: 'Instructora certificada en Pilates con enfoque en fortalecimiento del core y mejora de la flexibilidad. Mi pasión es ayudar a las personas a desarrollar una conexión profunda con su cuerpo.'
  },
  {
    id: '4',
    name: 'Carlos Mendez',
    specialty: 'Aqua Fitness',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    experience: '4 años',
    description: 'Especialista en actividades acuáticas',
    bio: 'Especialista en fitness acuático y rehabilitación. Mis clases de aqua aeróbicos son perfectas para personas de todas las edades que buscan un ejercicio efectivo y de bajo impacto.'
  },
  {
    id: '5',
    name: 'María Fernández',
    specialty: 'Zumba y Baile',
    photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    experience: '8 años',
    description: 'Instructora certificada en Zumba y bailes latinos',
    bio: 'Instructora de Zumba con 8 años de experiencia en bailes latinos. Mis clases son una fiesta donde combinas diversión, música y ejercicio cardiovascular de alta energía.'
  }
  ],

  products: [
  {
    id: '1',
    name: 'Botella de Agua Premium',
    price: 25,
    imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=300&h=300&fit=crop',
    description: 'Botella de acero inoxidable con aislamiento térmico',
    category: 'Accesorios',
    stock: 15,
    status: 'active'
  },
  {
    id: '2',
    name: 'Toalla de Gimnasio',
    price: 16,
    imageUrl: 'https://images.unsplash.com/photo-1582897968287-6ac7b28c2fbe?w=300&h=300&fit=crop',
    description: 'Toalla de microfibra absorbente y compacta',
    category: 'Accesorios',
    stock: 25,
    status: 'active'
  },
  {
    id: '3',
    name: 'Camiseta LevelUp',
    price: 32,
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
    description: 'Camiseta deportiva con logo del gimnasio',
    category: 'Ropa',
    stock: 20,
    status: 'active'
  },
  {
    id: '4',
    name: 'Shaker de Proteínas',
    price: 19,
    imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=300&h=300&fit=crop',
    description: 'Vaso mezclador con compartimento para suplementos',
    category: 'Suplementos',
    stock: 30,
    status: 'active'
  },
  {
    id: '5',
    name: 'Guantes de Entrenamiento',
    price: 23,
    imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop',
    description: 'Guantes con agarre superior para levantamiento',
    category: 'Accesorios',
    stock: 12,
    status: 'active'
  },
  {
    id: '6',
    name: 'Banda Elástica Set',
    price: 30,
    imageUrl: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=300&h=300&fit=crop',
    description: 'Set de 3 bandas elásticas de diferentes resistencias',
    category: 'Equipamiento',
    stock: 8,
    status: 'active'
  },
  {
    id: '7',
    name: 'Proteína Whey 2kg',
    price: 75,
    imageUrl: 'https://images.unsplash.com/photo-1594737625785-1d71c3a2e780?w=300&h=300&fit=crop',
    description: 'Proteína de suero de leche sabor vainilla, 2kg',
    category: 'Suplementos',
    stock: 5,
    status: 'active'
  },
  {
    id: '8',
    name: 'Mat de Yoga',
    price: 45,
    imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=300&h=300&fit=crop',
    description: 'Esterilla antideslizante para yoga y pilates',
    category: 'Equipamiento',
    stock: 0,
    status: 'active'
  }
  ],

  // Planes de membresía
  membershipPlans: [
    {
      id: '1',
      name: 'Básico',
      price: 29,
      duration: 'monthly',
      features: [
        'Acceso al gimnasio',
        'Clases grupales básicas',
        'Uso de vestuarios',
        'Rutina personalizada'
      ]
    },
    {
      id: '2',
      name: 'Premium',
      price: 49,
      duration: 'monthly',
      popular: true,
      features: [
        'Acceso ilimitado al gimnasio',
        'Todas las clases grupales',
        'Entrenamiento personal (1/mes)',
        'Análisis corporal mensual',
        'Acceso a área premium',
        'Descuentos en productos'
      ]
    },
    {
      id: '3',
      name: 'Elite',
      price: 79,
      duration: 'monthly',
      features: [
        'Todo lo del plan Premium',
        'Entrenamiento personal ilimitado',
        'Nutricionista incluido',
        'Clases privadas',
        'Invitado gratis 2 veces/mes',
        'Acceso 24/7'
      ]
    },
    {
      id: '4',
      name: 'Anual Premium',
      price: 490,
      duration: 'yearly',
      features: [
        'Plan Premium por 12 meses',
        '2 meses gratis',
        'Descuento del 15%',
        'Kit de bienvenida incluido'
      ]
    }
  ],

  membership: {
    planName: 'Plan Premium',
    startDate: '2025-01-01T00:00:00.000Z',
    endDate: '2025-12-31T23:59:59.000Z',
    status: 'active',
    price: 89.99
  },

  notifications: [
  {
    id: '1',
    title: 'Nueva clase disponible',
    message: 'Se ha agregado una nueva clase de Pilates para mañana',
    timestamp: '2025-08-14T10:30:00.000Z',
    read: false
  },
  {
    id: '2',
    title: 'Recordatorio de clase',
    message: 'Tu clase de Yoga Matutino es en 1 hora',
    timestamp: '2025-08-15T07:00:00.000Z',
    read: false
  },
  {
    id: '3',
    title: 'Membresía renovada',
    message: 'Tu membresía Premium ha sido renovada exitosamente',
    timestamp: '2025-08-01T12:00:00.000Z',
    read: true
  }
  ],

  // Datos para administración
  adminUsers: [
    {
      id: 'user1',
      name: 'Juan Pérez',
      email: 'juan@example.com',
      phone: '+1 234 567 8901',
      status: 'active',
      joinDate: '2024-01-15T00:00:00.000Z',
      membershipType: 'Premium',
      lastActivity: '2025-08-14T18:30:00.000Z'
    },
    {
      id: 'user2',
      name: 'María González',
      email: 'maria@example.com',
      phone: '+1 234 567 8902',
      status: 'active',
      joinDate: '2024-03-10T00:00:00.000Z',
      membershipType: 'Basic',
      lastActivity: '2025-08-13T14:20:00.000Z'
    },
    {
      id: 'user3',
      name: 'Carlos Ruiz',
      email: 'carlos@example.com',
      phone: '+1 234 567 8903',
      status: 'suspended',
      joinDate: '2024-02-20T00:00:00.000Z',
      membershipType: 'Premium',
      lastActivity: '2025-07-30T10:15:00.000Z'
    },
    {
      id: 'user4',
      name: 'Ana López',
      email: 'ana@example.com',
      phone: '+1 234 567 8904',
      status: 'inactive',
      joinDate: '2023-12-05T00:00:00.000Z',
      membershipType: 'Basic',
      lastActivity: '2025-06-15T09:45:00.000Z'
    },
    {
      id: 'user5',
      name: 'Diego Martín',
      email: 'diego@example.com',
      phone: '+1 234 567 8905',
      status: 'active',
      joinDate: '2024-05-18T00:00:00.000Z',
      membershipType: 'Premium',
      lastActivity: '2025-08-14T20:10:00.000Z'
    }
  ],

  adminCoaches: [
    {
      id: '1',
      name: 'Ana García',
      email: 'ana.garcia@leveluplab.com',
      phone: '+1 234 567 9001',
      specialty: 'Yoga y Meditación',
      status: 'active',
      experience: '5 años',
      rating: 4.8,
      classesThisMonth: 24,
      hourlyRate: 45.00,
      photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
      hireDate: '2020-03-15T00:00:00.000Z',
      certifications: ['RYT-200', 'Mindfulness'],
      description: 'Especialista en Hatha y Vinyasa Yoga con enfoque en mindfulness'
    },
    {
      id: '2',
      name: 'Miguel Santos',
      email: 'miguel.santos@leveluplab.com',
      phone: '+1 234 567 9002',
      specialty: 'CrossFit y Funcional',
      status: 'active',
      experience: '7 años',
      rating: 4.9,
      classesThisMonth: 32,
      hourlyRate: 60.00,
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      hireDate: '2018-07-20T00:00:00.000Z',
      certifications: ['CrossFit Level 2', 'NSCA-CPT'],
      description: 'Entrenador certificado especializado en fuerza funcional y acondicionamiento'
    },
    {
      id: '3',
      name: 'Sofia López',
      email: 'sofia.lopez@leveluplab.com',
      phone: '+1 234 567 9003',
      specialty: 'Pilates y Stretching',
      status: 'active',
      experience: '6 años',
      rating: 4.7,
      classesThisMonth: 28,
      hourlyRate: 50.00,
      photoUrl: 'https://images.unsplash.com/photo-1494790108755-2616b9e83c77?w=150&h=150&fit=crop&crop=face',
      hireDate: '2019-01-10T00:00:00.000Z',
      certifications: ['Pilates Method Alliance', 'Stott Pilates'],
      description: 'Instructora certificada en Pilates Clásico y Contemporáneo'
    },
    {
      id: '4',
      name: 'Carlos Mendez',
      email: 'carlos.mendez@leveluplab.com',
      phone: '+1 234 567 9004',
      specialty: 'Aqua Fitness',
      status: 'inactive',
      experience: '4 años',
      rating: 4.5,
      classesThisMonth: 0,
      hourlyRate: 40.00,
      photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      hireDate: '2021-05-12T00:00:00.000Z',
      certifications: ['AEA Aquatic Fitness', 'Water Safety'],
      description: 'Especialista en actividades acuáticas y rehabilitación'
    }
  ],

  adminProducts: [
    {
      id: '1',
      name: 'Botella de Agua Premium',
      category: 'Accesorios',
      price: 25.99,
      cost: 12.50,
      stock: 45,
      minStock: 10,
      status: 'active',
      supplier: 'Hydro Gear Co.',
      sku: 'BOT-001',
      description: 'Botella de acero inoxidable con aislamiento térmico',
      imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=300&h=300&fit=crop',
      dateAdded: '2024-01-10T00:00:00.000Z'
    },
    {
      id: '2',
      name: 'Toalla de Gimnasio',
      category: 'Accesorios',
      price: 15.50,
      cost: 8.00,
      stock: 28,
      minStock: 15,
      status: 'active',
      supplier: 'Sports Textiles Ltd.',
      sku: 'TOW-001',
      description: 'Toalla de microfibra absorbente y compacta',
      imageUrl: 'https://images.unsplash.com/photo-1582897968287-6ac7b28c2fbe?w=300&h=300&fit=crop',
      dateAdded: '2024-02-05T00:00:00.000Z'
    },
    {
      id: '3',
      name: 'Camiseta LevelUp',
      category: 'Ropa',
      price: 32.00,
      cost: 15.00,
      stock: 8,
      minStock: 20,
      status: 'low_stock',
      supplier: 'Premium Apparel',
      sku: 'SHIRT-001',
      description: 'Camiseta deportiva con logo del gimnasio',
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
      dateAdded: '2024-01-20T00:00:00.000Z'
    },
    {
      id: '4',
      name: 'Proteína Whey 2kg',
      category: 'Suplementos',
      price: 89.99,
      cost: 45.00,
      stock: 0,
      minStock: 5,
      status: 'out_of_stock',
      supplier: 'NutriSports',
      sku: 'PROT-001',
      description: 'Proteína de suero premium sabor vainilla',
      imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=300&h=300&fit=crop',
      dateAdded: '2024-03-12T00:00:00.000Z'
    }
  ],

  adminOrders: [
    {
      id: 'ORD-001',
      userId: 'user1',
      customerName: 'Juan Pérez',
      customerEmail: 'juan@example.com',
      items: [
        { productId: '1', productName: 'Botella de Agua Premium', quantity: 2, price: 25.99 },
        { productId: '2', productName: 'Toalla de Gimnasio', quantity: 1, price: 15.50 }
      ],
      total: 67.48,
      status: 'delivered',
      orderDate: '2025-08-10T14:30:00.000Z',
      deliveryDate: '2025-08-12T16:45:00.000Z',
      paymentMethod: 'credit_card',
      shippingAddress: 'Calle Principal 123, Ciudad'
    },
    {
      id: 'ORD-002',
      userId: 'user2',
      customerName: 'María González',
      customerEmail: 'maria@example.com',
      items: [
        { productId: '3', productName: 'Camiseta LevelUp', quantity: 1, price: 32.00 }
      ],
      total: 32.00,
      status: 'shipped',
      orderDate: '2025-08-13T09:15:00.000Z',
      deliveryDate: null,
      paymentMethod: 'paypal',
      shippingAddress: 'Avenida Central 456, Ciudad'
    },
    {
      id: 'ORD-003',
      userId: 'user5',
      customerName: 'Diego Martín',
      customerEmail: 'diego@example.com',
      items: [
        { productId: '1', productName: 'Botella de Agua Premium', quantity: 1, price: 25.99 },
        { productId: '4', productName: 'Proteína Whey 2kg', quantity: 1, price: 89.99 }
      ],
      total: 115.98,
      status: 'pending',
      orderDate: '2025-08-14T18:20:00.000Z',
      deliveryDate: null,
      paymentMethod: 'credit_card',
      shippingAddress: 'Boulevard Norte 789, Ciudad'
    }
  ],

  adminRoutes: [
    {
      id: 'route1',
      name: 'Ruta Centro',
      driver: 'Roberto Jiménez',
      vehicle: 'Mercedes Sprinter - ABC123',
      status: 'active',
      capacity: 15,
      currentPassengers: 12,
      stops: [
        { id: 'stop1', name: 'Plaza Principal', time: '07:00', address: 'Plaza Principal, Centro' },
        { id: 'stop2', name: 'Escuela Nacional', time: '07:15', address: 'Av. Educación 200' },
        { id: 'stop3', name: 'LevelUpLab', time: '07:30', address: 'Complejo Deportivo LevelUpLab' }
      ],
      schedule: {
        departure: '07:00',
        arrival: '07:30',
        return: '18:00'
      },
      daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    },
    {
      id: 'route2',
      name: 'Ruta Norte',
      driver: 'Carmen Silva',
      vehicle: 'Ford Transit - XYZ789',
      status: 'active',
      capacity: 12,
      currentPassengers: 8,
      stops: [
        { id: 'stop4', name: 'Centro Comercial Norte', time: '06:45', address: 'CC Norte, Local 1' },
        { id: 'stop5', name: 'Residencial Las Flores', time: '07:00', address: 'Calle Las Flores 150' },
        { id: 'stop6', name: 'LevelUpLab', time: '07:20', address: 'Complejo Deportivo LevelUpLab' }
      ],
      schedule: {
        departure: '06:45',
        arrival: '07:20',
        return: '18:15'
      },
      daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    },
    {
      id: 'route3',
      name: 'Ruta Sur',
      driver: 'Luis Martínez',
      vehicle: 'Chevrolet Express - DEF456',
      status: 'maintenance',
      capacity: 10,
      currentPassengers: 0,
      stops: [
        { id: 'stop7', name: 'Terminal Sur', time: '07:10', address: 'Terminal de Autobuses Sur' },
        { id: 'stop8', name: 'Universidad', time: '07:25', address: 'Ciudad Universitaria' },
        { id: 'stop9', name: 'LevelUpLab', time: '07:45', address: 'Complejo Deportivo LevelUpLab' }
      ],
      schedule: {
        departure: '07:10',
        arrival: '07:45',
        return: '17:45'
      },
      daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    }
  ],

  membershipPlans: [
    {
      id: 'plan1',
      name: 'Básico',
      price: 39.99,
      duration: 'monthly',
      status: 'active',
      features: [
        'Acceso al gimnasio',
        'Clases grupales básicas',
        'Vestidores y duchas'
      ],
      color: '#3498db',
      subscribers: 89,
      description: 'Plan ideal para comenzar tu rutina fitness'
    },
    {
      id: 'plan2',
      name: 'Premium',
      price: 89.99,
      duration: 'monthly',
      status: 'active',
      features: [
        'Acceso ilimitado al gimnasio',
        'Todas las clases grupales',
        'Entrenamiento personal (2 sesiones/mes)',
        'Acceso a zona VIP',
        'Toalla incluida',
        'Estacionamiento gratuito'
      ],
      color: '#f39c12',
      subscribers: 156,
      description: 'Plan completo con todos los beneficios'
    },
    {
      id: 'plan3',
      name: 'Elite',
      price: 149.99,
      duration: 'monthly',
      status: 'active',
      features: [
        'Todo lo del plan Premium',
        'Entrenamiento personal ilimitado',
        'Nutricionista personal',
        'Acceso a spa y sauna',
        'Clases privadas disponibles',
        'Programa de alimentación personalizado'
      ],
      color: '#8e44ad',
      subscribers: 45,
      description: 'Plan exclusivo para máximo rendimiento'
    },
    {
      id: 'plan4',
      name: 'Estudiante',
      price: 24.99,
      duration: 'monthly',
      status: 'active',
      features: [
        'Acceso al gimnasio (horarios limitados)',
        'Clases grupales básicas',
        'Descuento en productos de la tienda'
      ],
      color: '#2ecc71',
      subscribers: 67,
      description: 'Plan especial para estudiantes con credencial vigente'
    }
  ],

  birthdays: [
    {
      id: 'bday1',
      userId: 'user1',
      userName: 'Juan Pérez',
      email: 'juan@example.com',
      birthDate: '1990-08-20',
      age: 34,
      membershipType: 'Premium',
      upcomingBirthday: '2025-08-20',
      daysUntilBirthday: 6
    },
    {
      id: 'bday2',
      userId: 'user2',
      userName: 'María González',
      email: 'maria@example.com',
      birthDate: '1988-08-25',
      age: 36,
      membershipType: 'Basic',
      upcomingBirthday: '2025-08-25',
      daysUntilBirthday: 11
    },
    {
      id: 'bday3',
      userId: 'user5',
      userName: 'Diego Martín',
      email: 'diego@example.com',
      birthDate: '1992-08-15',
      age: 32,
      membershipType: 'Premium',
      upcomingBirthday: '2025-08-15',
      daysUntilBirthday: 1
    }
  ],

  // Alias for adminUsers to maintain consistency
  users: null // Will be set below
};

// Set users as reference to adminUsers for consistency
mockData.users = mockData.adminUsers;

// Mantener exports individuales para retrocompatibilidad
export const mockClasses = mockData.classes;
export const mockBookings = mockData.bookings;
export const mockCoaches = mockData.coaches;
export const mockProducts = mockData.products;
export const mockMembership = mockData.membership;
export const mockNotifications = mockData.notifications;

// Simulamos servicios de Firestore
export const mockFirestoreService = {
  // Simular colección de clases
  collection: (collectionName) => {
    const collections = {
      classes: mockClasses,
      coaches: mockCoaches,
      products: mockProducts,
      notifications: mockNotifications
    };

    return {
      orderBy: (field, direction) => ({
        onSnapshot: (callback) => {
          const data = collections[collectionName] || [];
          // Simular ordenación
          const sortedData = [...data].sort((a, b) => {
            if (direction === 'desc') return b[field] - a[field];
            return a[field] - b[field];
          });
          
          // Simular estructura de Firebase snapshot
          const snapshot = {
            forEach: (fn) => {
              sortedData.forEach(item => {
                fn({
                  id: item.id,
                  data: () => item
                });
              });
            },
            empty: sortedData.length === 0
          };
          
          setTimeout(() => callback(snapshot), 500);
          return () => {}; // unsubscribe
        }
      }),
      
      onSnapshot: (callback) => {
        const data = collections[collectionName] || [];
        const snapshot = {
          forEach: (fn) => {
            data.forEach(item => {
              fn({
                id: item.id,
                data: () => item
              });
            });
          },
          empty: data.length === 0
        };
        
        setTimeout(() => callback(snapshot), 500);
        return () => {}; // unsubscribe
      }
    };
  },

  // Simular documento específico
  doc: (path) => ({
    get: async () => ({
      exists: () => true,
      data: () => ({ role: 'customer' })
    })
  })
};
