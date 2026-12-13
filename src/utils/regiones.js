// Regiones de Chile con sus comunas principales (select en cascada).
// Es un subconjunto: si tu grupo ya tiene la lista completa, reemplaza este arreglo
// manteniendo la forma { nombre, comunas: [...] }.
export const REGIONES = [
  { nombre: 'Arica y Parinacota', comunas: ['Arica', 'Camarones', 'Putre', 'General Lagos'] },
  { nombre: 'Tarapacá', comunas: ['Iquique', 'Alto Hospicio', 'Pozo Almonte', 'Pica'] },
  { nombre: 'Antofagasta', comunas: ['Antofagasta', 'Calama', 'Mejillones', 'Tocopilla', 'Taltal'] },
  { nombre: 'Atacama', comunas: ['Copiapó', 'Vallenar', 'Caldera', 'Chañaral'] },
  { nombre: 'Coquimbo', comunas: ['La Serena', 'Coquimbo', 'Ovalle', 'Illapel', 'Vicuña'] },
  {
    nombre: 'Valparaíso',
    comunas: ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana', 'San Antonio', 'Quillota', 'Los Andes'],
  },
  {
    nombre: 'Metropolitana de Santiago',
    comunas: [
      'Santiago', 'Providencia', 'Las Condes', 'Ñuñoa', 'Maipú', 'Puente Alto', 'La Florida',
      'Huechuraba', 'Quilicura', 'Recoleta', 'Independencia', 'San Bernardo', 'Peñalolén',
    ],
  },
  { nombre: "O'Higgins", comunas: ['Rancagua', 'Machalí', 'San Fernando', 'Rengo', 'Santa Cruz'] },
  { nombre: 'Maule', comunas: ['Talca', 'Curicó', 'Linares', 'Constitución', 'Cauquenes'] },
  { nombre: 'Ñuble', comunas: ['Chillán', 'Chillán Viejo', 'San Carlos', 'Bulnes'] },
  {
    nombre: 'Biobío',
    comunas: ['Concepción', 'Talcahuano', 'Los Ángeles', 'Coronel', 'San Pedro de la Paz', 'Chiguayante'],
  },
  { nombre: 'La Araucanía', comunas: ['Temuco', 'Padre Las Casas', 'Villarrica', 'Angol', 'Pucón'] },
  { nombre: 'Los Ríos', comunas: ['Valdivia', 'La Unión', 'Panguipulli', 'Río Bueno'] },
  { nombre: 'Los Lagos', comunas: ['Puerto Montt', 'Osorno', 'Castro', 'Puerto Varas', 'Ancud'] },
  { nombre: 'Aysén', comunas: ['Coyhaique', 'Puerto Aysén', 'Chile Chico'] },
  { nombre: 'Magallanes', comunas: ['Punta Arenas', 'Puerto Natales', 'Porvenir'] },
];
