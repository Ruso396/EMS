import React, { useState, useEffect } from "react";
import AdminFooter from "../components/AdminFooter";
import EmployeeFooter from "../components/EmployeeFooter";
import { useUserRole } from "../hooks/useUserRole";

type AppLayoutProps = {
  children: React.ReactNode;
};

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const userRole = useUserRole();
  const [persistedRole, setPersistedRole] = useState<'admin' | 'employee' | null>(null);

  // Persist the role so footer doesn't disappear during temporary null states
  useEffect(() => {
    if (userRole === 'admin' || userRole === 'employee') {
      setPersistedRole(userRole);
    }
  }, [userRole]);

  // Use persisted role if current role is null (prevents footer from disappearing)
  const displayRole = userRole || persistedRole;

  return (
    <>
      {/* PAGE CONTENT */}
      {children}

      {/* ROLE-BASED FOOTER - Always render if we have a persisted role */}
      {displayRole === 'admin' && <AdminFooter />}
      {displayRole === 'employee' && <EmployeeFooter />}
    </>
  );
};

export default AppLayout;
