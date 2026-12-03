// Resolución de módulos en las pruebas: encadena el resolvedor oficial de Reanimated 4
// (usa las versiones web de worklets, sin módulo nativo) con el de React Native
// que ya traía jest-expo, para no perder ninguno de los dos.
const reactNativeResolver = require('@react-native/jest-preset/jest/resolver');
const reanimatedResolver = require('react-native-reanimated/jest/resolver');

module.exports = (request, options) =>
  reanimatedResolver(request, {
    ...options,
    defaultResolver: (req, opts) =>
      reactNativeResolver(req, { ...opts, defaultResolver: options.defaultResolver }),
  });
