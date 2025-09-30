import { registerWebModule, NativeModule } from 'expo';

import { ReactNativeFusedLocationModuleEvents } from './ReactNativeFusedLocation.types';

class ReactNativeFusedLocationModule extends NativeModule<ReactNativeFusedLocationModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
}

export default registerWebModule(ReactNativeFusedLocationModule, 'ReactNativeFusedLocationModule');
