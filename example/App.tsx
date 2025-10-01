// example/App.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Button,
  Platform,
  PermissionsAndroid,
  NativeModules,
  StyleSheet,
} from "react-native";
import { requireNativeModule, EventEmitter } from "expo-modules-core";

const FusedLocation = requireNativeModule("ReactNativeFusedLocation");
const emitter = new EventEmitter(FusedLocation);

export default function App() {
  const [loc, setLoc] = useState(null);
  const [sub, setSub] = useState(null);

  useEffect(() => {
    return () => {
      // cleanup on unmount
      if (sub) sub.remove();
    };
  }, [sub]);

  const requestPermissions = async () => {
    if (Platform.OS !== "android") return true;
    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      ]);

      const fine = granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED;
      const coarse = granted[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED;
      if (!fine && !coarse) {
        alert("Location permission denied");
        return false;
      }
      return true;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const start = async () => {
    const ok = await requestPermissions();
    if (!ok) return;
    // subscribe to updates
    const s = emitter.addListener("onLocationUpdate", (event) => {
      console.log("JS onLocationUpdate", event);
      setLoc(event);
    });
    setSub(s);
    // ask native module to start updates
    FusedLocation.startLocationUpdates();
  };

  const stop = () => {
    FusedLocation.stopLocationUpdates();
    if (sub) {
      sub.remove();
      setSub(null);
    }
  };

  const getCurrent = async () => {
    const ok = await requestPermissions();
    if (!ok) return;
    try {
      const current = await FusedLocation.getCurrentLocation();
      console.log("getCurrentLocation ->", current);
      setLoc(current);
    } catch (e) {
      console.warn("getCurrentLocation error:", e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={{ marginBottom: 8 }}>Location: {loc ? JSON.stringify(loc) : "—"}</Text>
      <Button title="Get Current Location" onPress={getCurrent} />
      <View style={{ height: 8 }} />
      <Button title="Start Updates" onPress={start} />
      <View style={{ height: 8 }} />
      <Button title="Stop Updates" onPress={stop} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
});
