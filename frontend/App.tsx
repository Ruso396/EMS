// App.tsx
import React, { useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-gesture-handler';
import 'react-native-reanimated';
import AppNavigator from './src/navigation';
import AdminHeader from './src/components/AdminHeader';
import EmployeeHeader from './src/components/EmployeeHeader';
import { useUserRole } from './src/hooks/useUserRole';

export default function App() {
  const navigationRef = useRef<any>(null);
  const [currentRouteName, setCurrentRouteName] = useState<string>('');
  const userRole = useUserRole();

  const handleRouteChange = (routeName: string) => {
    setCurrentRouteName(routeName);
  };

  // Show AdminHeader only for admin users, not on Login screen
  const showAdminHeader = 
    userRole === 'admin' && 
    currentRouteName !== 'Login' && 
    currentRouteName !== '';

  // Show EmployeeHeader only for employee users, not on Login screen
  const showEmployeeHeader = 
    userRole === 'employee' && 
    currentRouteName !== 'Login' && 
    currentRouteName !== '';

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        {/* GLOBAL HEADER - Only for admin users */}
        {showAdminHeader && (
          <AdminHeader navigationRef={navigationRef} currentRouteName={currentRouteName} />
        )}
        
        {/* GLOBAL HEADER - Only for employee users */}
        {showEmployeeHeader && (
          <EmployeeHeader navigationRef={navigationRef} currentRouteName={currentRouteName} />
        )}
        
        {/* NAVIGATION CONTAINER */}
        <AppNavigator onRouteChange={handleRouteChange} navigationRef={navigationRef} />
        
        <StatusBar style="auto" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
