import React, { useEffect } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type NavigationGuardProps = {
  children: React.ReactNode;
  allowedRoles: ('admin' | 'employee')[];
  fallbackRoute: string;
};

const NavigationGuard: React.FC<NavigationGuardProps> = ({
  children,
  allowedRoles,
  fallbackRoute,
}) => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const [isAuthorized, setIsAuthorized] = React.useState<boolean | null>(null);

  useEffect(() => {
    const checkAuthorization = async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (!userJson) {
          setIsAuthorized(false);
          navigation.replace('Login');
          return;
        }

        const user = JSON.parse(userJson);
        const userRole = user?.role;

        if (!userRole || !allowedRoles.includes(userRole)) {
          setIsAuthorized(false);
          // Redirect to appropriate dashboard based on role
          if (userRole === 'admin') {
            navigation.replace('AdminDashboard');
          } else if (userRole === 'employee') {
            navigation.replace('EmployeeDashboard');
          } else {
            navigation.replace('Login');
          }
          return;
        }

        setIsAuthorized(true);
      } catch (error) {
        console.warn('Navigation guard error:', error);
        setIsAuthorized(false);
        navigation.replace('Login');
      }
    };

    checkAuthorization();
  }, [route.name]);

  if (isAuthorized === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#172554" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8efeb',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
});

export default NavigationGuard;

