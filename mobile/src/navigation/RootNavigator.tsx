/**
 * GymBud Mobile — Root Navigator
 *
 * Switches between Auth stack and Main tabs based on auth state.
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../store/authStore';
import { Text } from 'react-native';
import { colors } from '../theme';

// Emoji tab icons: no icon font needed in the APK
function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
}

// ─── Screens ────────────────────────────────
// Auth
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';

// Main
import DashboardScreen from '../screens/home/DashboardScreen';
import WorkoutPlanScreen from '../screens/workout/WorkoutPlanScreen';
import FitcheckCameraScreen from '../screens/fitcheck/FitcheckCameraScreen';
import DailyLogScreen from '../screens/dailylog/DailyLogScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

// Types
import { RootStackParamList, AuthStackParamList, MainTabParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();


// ─── Auth Navigator ─────────────────────────
function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} />
      <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
    </AuthStack.Navigator>
  );
}


// ─── Main Tab Navigator ─────────────────────
function MainNavigator() {
  return (
    <MainTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.surfaceBorder,
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <MainTab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: 'Home', tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} /> }}
      />
      <MainTab.Screen
        name="Workout"
        component={WorkoutPlanScreen}
        options={{ tabBarLabel: 'Workout', tabBarIcon: ({ focused }) => <TabIcon emoji="💪" focused={focused} /> }}
      />
      <MainTab.Screen
        name="FitcheckTab"
        component={FitcheckCameraScreen}
        options={{ tabBarLabel: 'Fitcheck', tabBarIcon: ({ focused }) => <TabIcon emoji="📸" focused={focused} /> }}
      />
      <MainTab.Screen
        name="DailyLog"
        component={DailyLogScreen}
        options={{ tabBarLabel: 'Log', tabBarIcon: ({ focused }) => <TabIcon emoji="📝" focused={focused} /> }}
      />
      <MainTab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile', tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} /> }}
      />
    </MainTab.Navigator>
  );
}


// ─── Root Navigator ─────────────────────────
export default function RootNavigator() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <RootStack.Screen name="Main" component={MainNavigator} />
            <RootStack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: 'slide_from_bottom' }} />
          </>
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
