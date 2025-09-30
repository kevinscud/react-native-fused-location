// Reexport the native module. On web, it will be resolved to ReactNativeFusedLocationModule.web.ts
// and on native platforms to ReactNativeFusedLocationModule.ts
export { default } from './ReactNativeFusedLocationModule';
export { default as ReactNativeFusedLocationView } from './ReactNativeFusedLocationView';
export * from  './ReactNativeFusedLocation.types';
