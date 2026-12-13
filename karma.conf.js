// Configuración de Karma para las pruebas unitarias del FrontEnd (Jasmine + cobertura con Istanbul).
// - "npm test": modo interactivo en Chrome.
// - "npm run test:cov": una sola ejecución en Chrome sin ventana, con reporte de cobertura para SonarQube.
module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
      require('@angular-devkit/build-angular/plugins/karma'),
    ],
    client: {
      jasmine: { random: false },
      clearContext: false, // deja visible el resultado de Jasmine en el navegador
    },
    jasmineHtmlReporter: { suppressAll: true },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/frontend_foro'),
      subdir: '.',
      reporters: [
        { type: 'html' }, // coverage/frontend_foro/index.html
        { type: 'lcovonly' }, // coverage/frontend_foro/lcov.info -> lo lee SonarQube
        { type: 'text-summary' }, // resumen en la consola
      ],
      // La ejecución falla si la cobertura baja del 80 % que exige la pauta
      check: {
        global: { statements: 80, branches: 80, functions: 80, lines: 80 },
      },
    },
    reporters: ['progress', 'kjhtml', 'coverage'],
    browsers: ['Chrome'],
    customLaunchers: {
      ChromeHeadlessCI: { base: 'ChromeHeadless', flags: ['--no-sandbox'] },
    },
    restartOnFileChange: true,
  });
};
