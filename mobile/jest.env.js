// Entorno de pruebas: el de jest-expo más CanvasKit (Skia en WebAssembly).
// Hace lo mismo que @shopify/react-native-skia/jestEnv.js, pero sin perder los
// ajustes del entorno nativo de jest-expo (condiciones de exportación y limpieza de mocks).
const ExpoEnvironment = require('jest-expo/src/preset/nativeEnvironment');
const CanvasKitInit = require('canvaskit-wasm/bin/full/canvaskit');

class SkiaExpoEnvironment extends ExpoEnvironment {
  async setup() {
    await super.setup();
    this.global.CanvasKit = await CanvasKitInit({});
  }
}

module.exports = SkiaExpoEnvironment;
