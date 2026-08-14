import { Sidebar } from '@/components/layout/Sidebar';
import { WorkspacePage } from '@/pages/WorkspacePage';
import { useState } from 'react';

export default function App() {
  const [activeSidebarItem, setActiveSidebarItem] = useState('problems');

  return (
    <div className="flex h-screen overflow-hidden bg-[#0d0d0d]">
      {/* Sidebar */}
      <Sidebar
        activeItem={activeSidebarItem}
        onItemClick={setActiveSidebarItem}
      />

      {/* Main workspace */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <WorkspacePage />
      </div>
    </div>
  );
}
