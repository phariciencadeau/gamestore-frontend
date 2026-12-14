// Configuración de Karma + Jasmine para el frontend de GameStore.
// Ejecutar con:  npm run test:karma
module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', 'webpack'],

    // Un solo archivo de entrada que carga todos los *.spec.js(x) de la carpeta test/
    files: [{ pattern: 'test/index.js', watched: false }],
    preprocessors: { 'test/index.js': ['webpack'] },

    webpack: {
      mode: 'development',
      devtool: false,
      resolve: { extensions: ['.js', '.jsx'] },
      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                presets: [
                  ['@babel/preset-env', { targets: { chrome: '100' } }],
                  ['@babel/preset-react', { runtime: 'automatic' }],
                ],
                // Mide la cobertura solo del código de src/ (no de los specs ni de node_modules)
                plugins: [['istanbul', { include: ['src/**/*.js', 'src/**/*.jsx'] }]],
              },
            },
          },
          // Los componentes importan archivos .css: aquí solo se cargan, no se prueban
          { test: /\.css$/, use: ['style-loader', 'css-loader'] },
        ],
      },
    },

    reporters: ['spec', 'coverage'],
   coverageReporter: {
  dir: 'coverage',
  subdir: '.', // deja el informe en coverage/index.html
  reporters: [{ type: 'text-summary' }, { type: 'html' }, { type: 'lcov' }],
},

    browsers: ['ChromeHeadless'],
    customLaunchers: {
      ChromeHeadlessCI: { base: 'ChromeHeadless', flags: ['--no-sandbox'] },
    },
    singleRun: true,
    restartOnFileChange: false,
  });
};