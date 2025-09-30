import { requireNativeView } from 'expo';
import * as React from 'react';

import { ReactNativeFusedLocationViewProps } from './ReactNativeFusedLocation.types';

const NativeView: React.ComponentType<ReactNativeFusedLocationViewProps> =
  requireNativeView('ReactNativeFusedLocation');

export default function ReactNativeFusedLocationView(props: ReactNativeFusedLocationViewProps) {
  return <NativeView {...props} />;
}
