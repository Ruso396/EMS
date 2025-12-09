import React, { useRef, useState } from "react";
import { NavigationContainer, NavigationState } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import Login from "../screens/Login";
import AdminDashboard from "../screens/AdminDashboard";
import AttendanceScreen from "../screens/Attendence/Attendence";
import AdminProfile from "../screens/AdminProfile/AdminProfile";
import LeaveRequestDetails from "../screens/LeaveManagement/LeaveRequestFrom";
import ManageSalary from "../screens/Salary/ManageSalary";
import PayslipDetails from "../screens/Salary/SalaryDetails";
import AddEmployeeForm from "../screens/Employee/AddEmployee";
import EmployeeList from "../screens/EmployeeList/EmployeeList";
import TrashedEmployeeList from "../screens/EmployeeList/TrashedEmployee";
import SalaryStatusForm from "../screens/Salary/SalaryForm";

import AppLayout from "../Layout/AppLayout";
import NavigationGuard from "../components/NavigationGuard";
import EmployeeAttendanceScreen from "../screens/EmployeeDashboard/EmployeeAttendance";
import EmployeeDashboard from "../screens/EmployeeDashboard/EmployeeDashboard";
import EmployeeLeaveManagement from "../screens/EmployeeDashboard/EmployeeLeaveManagement";
import EmployeeProfile from "../screens/EmployeeDashboard/EmployeeProfile";
import LeaveStatus from "../screens/EmployeeDashboard/LeaveStatus";
import PaySlip from "../screens/EmployeeDashboard/PaySlip";
import CalendarScreen from "../screens/CalendarScreen";

const Stack = createStackNavigator();

// Helper function to get current route name from navigation state
const getRouteName = (state: NavigationState | undefined): string => {
  if (!state || typeof state.index !== "number") {
    return "Unknown";
  }

  const route = state.routes[state.index];

  if (route.state) {
    return getRouteName(route.state as NavigationState);
  }

  return route.name;
};

type AppNavigatorProps = {
  onRouteChange?: (routeName: string) => void;
  navigationRef?: React.RefObject<any>;
};

const AppNavigator: React.FC<AppNavigatorProps> = ({ onRouteChange, navigationRef }) => {
  const internalRef = useRef<any>(null);
  const ref = navigationRef || internalRef;

  const handleStateChange = (state: NavigationState | undefined) => {
    const routeName = getRouteName(state);
    onRouteChange?.(routeName);
  };

  return (
    <NavigationContainer ref={ref} onStateChange={handleStateChange}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        {/* Login without header+footer */}
        <Stack.Screen name="Login" component={Login} />

        {/* ADMIN SCREENS - Only accessible to admin */}
        <Stack.Screen name="AdminDashboard">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <AdminDashboard />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="Attendance">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <AttendanceScreen />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="LeaveRequests">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <LeaveRequestDetails />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="Calendar">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <CalendarScreen />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="AdminProfile">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <AdminProfile />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="AddEmployee">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <AddEmployeeForm />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="ManageEmployee">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <EmployeeList />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="TrashedEmployee">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <TrashedEmployeeList />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="AddSalary">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <SalaryStatusForm />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="ManageSalary">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <ManageSalary />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="PayslipDetails">
          {() => (
            <NavigationGuard allowedRoles={['admin']} fallbackRoute="AdminDashboard">
              <AppLayout>
                <PayslipDetails />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        {/* EMPLOYEE SCREENS - Only accessible to employee */}
        <Stack.Screen name="EmployeeDashboard">
          {() => (
            <NavigationGuard allowedRoles={['employee']} fallbackRoute="EmployeeDashboard">
              <AppLayout>
                <EmployeeDashboard />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="EmployeeAttendance">
          {() => (
            <NavigationGuard allowedRoles={['employee']} fallbackRoute="EmployeeDashboard">
              <AppLayout>
                <EmployeeAttendanceScreen />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="EmployeeLeaveManagement">
          {() => (
            <NavigationGuard allowedRoles={['employee']} fallbackRoute="EmployeeDashboard">
              <AppLayout>
                <EmployeeLeaveManagement />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="EmployeeProfile">
          {() => (
            <NavigationGuard allowedRoles={['employee']} fallbackRoute="EmployeeDashboard">
              <AppLayout>
                <EmployeeProfile />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="LeaveStatus">
          {() => (
            <NavigationGuard allowedRoles={['employee']} fallbackRoute="EmployeeDashboard">
              <AppLayout>
                <LeaveStatus />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

        <Stack.Screen name="PaySlip">
          {() => (
            <NavigationGuard allowedRoles={['employee']} fallbackRoute="EmployeeDashboard">
              <AppLayout>
                <PaySlip />
              </AppLayout>
            </NavigationGuard>
          )}
        </Stack.Screen>

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
