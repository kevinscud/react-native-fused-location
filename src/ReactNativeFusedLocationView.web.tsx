import * as React from 'react';

import { ReactNativeFusedLocationViewProps } from './ReactNativeFusedLocation.types';

export default function ReactNativeFusedLocationView(props: ReactNativeFusedLocationViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
