// src/components/layouts/MainLayout.tsx
import { Outlet } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Sidebar from '../components/Sidebar';
import { useAuthContext } from '../App';

const MainLayout = () => {
  const { user, logout } = useAuthContext();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation en haut */}
      <Navigation user={user} onLogout={logout} />
      
      <div className="flex pt-16">
        {/* Sidebar à gauche */}
        <div className="hidden lg:block w-64 fixed left-0 top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-gray-200 bg-white">
          <Sidebar user={user} />
        </div>
        
        {/* Contenu principal */}
        <main className="flex-1 lg:ml-64">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;