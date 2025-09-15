// Configuración básica de i18n para español
const translations = {
  login: 'Iniciar Sesión',
  email_address: 'Correo electrónico',
  password: 'Contraseña',
  register: 'Registrarse',
  welcome: 'Bienvenido'
};

export default {
  t: (key) => translations[key] || key
};
