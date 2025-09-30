import { NativeModule, requireNativeModule } from 'expo';

import { ReactNativeFusedLocationModuleEvents } from './ReactNativeFusedLocation.types';

declare class ReactNativeFusedLocationModule extends NativeModule<ReactNativeFusedLocationModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ReactNativeFusedLocationModule>('ReactNativeFusedLocation');
