window.process = { env: { NODE_ENV: 'test' } };

// Carga automáticamente todos los archivos *.spec.js y *.spec.jsx de esta carpeta
const contexto = require.context('./', true, /\.spec\.jsx?$/);
contexto.keys().forEach(contexto);