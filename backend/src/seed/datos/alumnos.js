// Padrón FICTICIO. Los números reales del equipo van en backend/seed.local.json
// (no versionado), con el formato: { "alumnos": [ { "numeroControl", "nombre", "carrera" } ] }

export const ALUMNOS = [
  { numeroControl: '22130001', nombre: 'Alumno Demo', carrera: 'Ing. en Sistemas Computacionales' },
  { numeroControl: '21130102', nombre: 'Ana Sofía Martínez Ríos', carrera: 'Ing. en Sistemas Computacionales' },
  { numeroControl: '21130215', nombre: 'Luis Fernando Garza Treviño', carrera: 'Ing. Industrial' },
  { numeroControl: '22130318', nombre: 'Mariana Elizondo Castro', carrera: 'Ing. Mecatrónica' },
  { numeroControl: '22130427', nombre: 'José Ángel Hernández Soto', carrera: 'Ing. Mecánica' },
  { numeroControl: '20130533', nombre: 'Daniela Ruiz Valdés', carrera: 'Ing. en Gestión Empresarial' },
  { numeroControl: '23130641', nombre: 'Carlos Iván Ramírez Luna', carrera: 'Ing. Electrónica' },
  { numeroControl: '23130756', nombre: 'Fernanda Aguilar Ochoa', carrera: 'Ing. Química' },
  { numeroControl: '21130862', nombre: 'Jorge Alberto Salazar Peña', carrera: 'Ing. Eléctrica' },
  { numeroControl: '22130974', nombre: 'Valeria Montes de Oca Díaz', carrera: 'Lic. en Administración' },
  { numeroControl: '24131085', nombre: 'Emiliano Torres Galindo', carrera: 'Ing. en Sistemas Computacionales' },
  { numeroControl: '24131190', nombre: 'Ximena Delgado Fuentes', carrera: 'Ing. Industrial' },
  { numeroControl: '20131203', nombre: 'Ricardo Méndez Carrillo', carrera: 'Ing. Mecánica' },
  { numeroControl: '21131317', nombre: 'Paola Guadalupe Reyes Ibarra', carrera: 'Ing. en Gestión Empresarial' },
  { numeroControl: '23131428', nombre: 'Diego Armando Cisneros Vega', carrera: 'Ing. Mecatrónica' },
  { numeroControl: '22131536', nombre: 'Andrea Lizeth Nava Robles', carrera: 'Ing. Química' },
  { numeroControl: '24131649', nombre: 'Sebastián Cárdenas Olivas', carrera: 'Ing. Electrónica' },
  { numeroControl: '20131752', nombre: 'Karla Patricia Esparza Mora', carrera: 'Lic. en Administración' },
  { numeroControl: '23131860', nombre: 'Héctor Manuel Villarreal Ortiz', carrera: 'Ing. Eléctrica' },
  { numeroControl: '21131971', nombre: 'Regina Báez Contreras', carrera: 'Ing. en Sistemas Computacionales' },
];

// Alumnos del padrón que el seed convierte en usuarios ya verificados para que
// los objetos de ejemplo tengan distintos autores (contraseña aleatoria: no se usan para entrar).
export const REPORTEROS_EJEMPLO = {
  ana: '21130102',
  luis: '21130215',
  mariana: '22130318',
};
