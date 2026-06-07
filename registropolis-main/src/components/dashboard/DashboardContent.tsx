import React from 'react';
import { useBusinessDataInit } from '@/hooks/useBusinessDataInit';
import DashboardSection from './DashboardSection';

interface DashboardContentProps {
  activeSection: string;
}

const DashboardContent: React.FC<DashboardContentProps> = ({ activeSection }) => {
  useBusinessDataInit();

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <DashboardSection activeSection={activeSection} />
    </div>
  );
};

export default DashboardContent;
