import React from 'react';
import { Outlet } from 'react-router-dom';
import { DashboardLayout } from './DashboardLayout';

/**
 * Global persistent layout wrapper for all Farmer Dashboard routes.
 * Ensures the header, sidebar, branding, theme toggle, and language selector
 * persist across all sub-navigation without remounting or layout shifts.
 */
export const FarmerDashboardLayout: React.FC = () => {
  return (
    <DashboardLayout role="farmer">
      <Outlet />
    </DashboardLayout>
  );
};

export default FarmerDashboardLayout;
