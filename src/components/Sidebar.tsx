// src/components/Sidebar.tsx
import { NavLink, useLocation } from 'react-router-dom';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'directeur' | 'formateur' | 'etudiant';
}

interface SidebarProps {
  user: User;
}

const Sidebar = ({ user }: SidebarProps) => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navigationItems = [
    {
      name: 'Tableau de bord',
      path: '/dashboard',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
      visible: true
    },
    {
      name: 'Créer un espace',
      path: '/create-space',
      icon: 'M12 4v16m8-8H4',
      visible: user.role === 'directeur' || user.role === 'formateur'
    },
    {
      name: 'Espaces',
      path: '/spaces',
      icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
      visible: true
    },
    {
      name: 'Formateurs',
      path: '/formateurs',
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      visible: user.role === 'directeur' || user.role === 'formateur'
    },
    {
      name: 'Promotions',
      path: '/promotions',
      icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
      visible: user.role === 'directeur' || user.role === 'formateur'
    },
    {
      name: 'Étudiants',
      path: '/students',
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10',
      visible: user.role === 'directeur' || user.role === 'formateur'
    },
  ];

  return (
    <div className="p-6">
        
      {/* Liste de navigation */}
      <div className="space-y-2">
        {navigationItems
          .filter(item => item.visible)
          .map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={`
                flex items-center space-x-3 px-4 py-3 rounded-lg transition-all
                ${isActive(item.path) 
                  ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                  : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                }
              `}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
              </svg>
              <span className="font-medium">{item.name}</span>
            </NavLink>
          ))}
      </div>

      {/* Section profil */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex items-center space-x-3 px-4 py-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {user.fullName
              .split(' ')
              .map(part => part[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)}
          </div>
          <div>
            <div className="font-semibold text-gray-900">{user.fullName}</div>
            <div className="text-xs text-gray-500">
              {user.role === 'directeur' ? 'Directeur' : 
               user.role === 'formateur' ? 'Formateur' : 'Étudiant'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;