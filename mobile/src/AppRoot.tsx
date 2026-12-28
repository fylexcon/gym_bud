/**
 * GymBud Mobile — App root
 *
 * Entry component for the modular app in src/: auth stack
 * (Login, Signup) and main tabs (Home, Workout, Fitcheck, Log, Profile).
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './navigation/RootNavigator';

export default function AppRoot() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}
