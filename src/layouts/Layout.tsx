// src/components/layouts/Layout.tsx
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navigation from '../components/Navigation';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'directeur' | 'formateur' | 'etudiant';
}

interface LayoutProps {
  user: User;
  onLogout: () => void;
}

const Layout = ({ user, onLogout }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation en haut */}
      <Navigation user={user} onLogout={onLogout} />
      
      <div className="flex pt-16">
        {/* Sidebar à gauche */}
        <div className="hidden lg:block w-64 fixed left-0 top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-gray-200 bg-white">
          <Sidebar user={user} />
        </div>
        
        {/* Contenu principal avec padding pour la sidebar */}
        <main className="flex-1 lg:ml-64">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;