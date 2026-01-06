import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'directeur' | 'formateur' | 'etudiant';
}

interface NavigationProps {
  onLogout: () => void;
  user: User | null;
}

const Navigation = ({ onLogout, user }: NavigationProps) => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getRoleLabel = (role: string) => {
    const labels: { [key: string]: string } = {
      directeur: 'Directeur',
      formateur: 'Formateur',
      etudiant: 'Étudiant'
    };
    return labels[role] || role;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isActive = (path: string) => location.pathname === path;

  if (!user) return null;

  return (
    <>
      {/* Navigation principale */}
      <nav className={`
        fixed top-0 left-0 right-0 z-50 
        bg-white border-b border-gray-200
        transition-all duration-300
        ${scrolled ? 'shadow-sm py-2' : 'py-3'}
      `}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            
            {/* Logo */}
            <div className="flex items-center flex-shrink-0">
              <Link to="/dashboard" className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center shadow-sm">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div className="hidden sm:block">
                  <div className="text-lg font-semibold text-gray-900 leading-tight">SETICE</div>
                  <div className="text-xs text-gray-500 font-medium">Espace Pédagogique</div>
                </div>
              </Link>
            </div>

            {/* Navigation - AU CENTRE */}
            <div className="hidden md:flex items-center justify-center absolute left-1/2 transform -translate-x-1/2">
              <div className="flex items-center space-x-6 bg-gray-50 rounded-xl p-2 px-4">
                {/* Tableau de bord - Toujours visible */}
                <Link
                  to="/dashboard"
                  className={`
                    flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                    ${isActive('/dashboard') 
                      ? 'bg-white text-blue-600 shadow-md' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                    }
                  `}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span className="font-semibold">Tableau de bord</span>
                </Link>
                
                {/* Créer un espace - Directeurs et formateurs seulement */}
                {(user.role === 'directeur' || user.role === 'formateur') && (
                  <Link
                    to="/create-space"
                    className={`
                      flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                      ${isActive('/create-space') 
                        ? 'bg-white text-blue-600 shadow-md' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                      }
                    `}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="font-semibold">Créer un espace</span>
                  </Link>
                )}
                
                {/* Espaces - Toujours visible */}
                <Link
                  to="/spaces"
                  className={`
                    flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                    ${isActive('/spaces') 
                      ? 'bg-white text-blue-600 shadow-md' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                    }
                  `}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span className="font-semibold">Espaces</span>
                </Link>
                
                {/* Formateurs - Directeurs et formateurs seulement */}
                {(user.role === 'directeur' || user.role === 'formateur') && (
                  <Link
                    to="/formateurs"
                    className={`
                      flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                      ${isActive('/formateurs') 
                        ? 'bg-white text-blue-600 shadow-md' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                      }
                    `}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="font-semibold">Formateurs</span>
                  </Link>
                )}
                
                {/* Promotions - Directeurs et formateurs seulement */}
                {(user.role === 'directeur' || user.role === 'formateur') && (
                  <Link
                    to="/promotions"
                    className={`
                      flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                      ${isActive('/promotions') 
                        ? 'bg-white text-blue-600 shadow-md' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                      }
                    `}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <span className="font-semibold">Promotions</span>
                  </Link>
                )}
                
                {/* Étudiants - Directeurs et formateurs seulement */}
                {(user.role === 'directeur' || user.role === 'formateur') && (
                  <Link
                    to="/students"
                    className={`
                      flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                      ${isActive('/students') 
                        ? 'bg-white text-blue-600 shadow-md' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                      }
                    `}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10" />
                    </svg>
                    <span className="font-semibold">Étudiants</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Actions - À DROITE */}
            <div className="flex items-center space-x-4">
              {/* Bouton menu mobile */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              {/* Menu profil */}
              <div className="relative">
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center space-x-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="hidden lg:flex flex-col items-end">
                    <div className="text-sm font-semibold text-gray-900">{user.fullName}</div>
                    <div className="text-xs text-gray-500">{getRoleLabel(user.role)}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {getInitials(user.fullName)}
                    </div>
                    <svg 
                      className={`w-4 h-4 text-gray-400 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {/* Dropdown profil */}
                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="text-sm font-semibold text-gray-900">{user.fullName}</div>
                      <div className="text-xs text-gray-500">{getRoleLabel(user.role)}</div>
                      <div className="text-xs text-gray-400">{user.email}</div>
                    </div>
                    
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center space-x-3 px-4 py-3 border-t border-gray-100 hover:bg-red-50 text-red-600 transition-colors mt-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span className="text-sm font-semibold">Déconnexion</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Menu mobile */}
        <div className={`
          md:hidden bg-white border-t border-gray-200
          transition-all duration-300 overflow-hidden
          ${mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}
        `}>
          <div className="container mx-auto px-4 py-4">
            {/* Navigation mobile */}
            <div className="space-y-2 mb-4">
              {/* Tableau de bord */}
              <Link
                to="/dashboard"
                className={`
                  flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors
                  ${isActive('/dashboard') 
                    ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                    : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                  }
                `}
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center
                  ${isActive('/dashboard') ? 'bg-blue-100' : 'bg-gray-100'}
                `}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <span className="font-semibold text-base">Tableau de bord</span>
              </Link>

              {/* Créer un espace - Directeurs et formateurs seulement */}
              {(user.role === 'directeur' || user.role === 'formateur') && (
                <Link
                  to="/create-space"
                  className={`
                    flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors
                    ${isActive('/create-space') 
                      ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                      : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                    }
                  `}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className={`
                    w-12 h-12 rounded-xl flex items-center justify-center
                    ${isActive('/create-space') ? 'bg-blue-100' : 'bg-gray-100'}
                  `}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <span className="font-semibold text-base">Créer un espace</span>
                </Link>
              )}

              {/* Espaces */}
              <Link
                to="/spaces"
                className={`
                  flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors
                  ${isActive('/spaces') 
                    ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                    : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                  }
                `}
                onClick={() => setMobileMenuOpen(false)}
              >
                <div className={`
                  w-12 h-12 rounded-xl flex items-center justify-center
                  ${isActive('/spaces') ? 'bg-blue-100' : 'bg-gray-100'}
                `}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <span className="font-semibold text-base">Espaces</span>
              </Link>

              {/* Formateurs - Directeurs et formateurs seulement */}
              {(user.role === 'directeur' || user.role === 'formateur') && (
                <Link
                  to="/formateurs"
                  className={`
                    flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors
                    ${isActive('/formateurs') 
                      ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                      : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                    }
                  `}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className={`
                    w-12 h-12 rounded-xl flex items-center justify-center
                    ${isActive('/formateurs') ? 'bg-blue-100' : 'bg-gray-100'}
                  `}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <span className="font-semibold text-base">Formateurs</span>
                </Link>
              )}

              {/* Promotions - Directeurs et formateurs seulement */}
              {(user.role === 'directeur' || user.role === 'formateur') && (
                <Link
                  to="/promotions"
                  className={`
                    flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors
                    ${isActive('/promotions') 
                      ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                      : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                    }
                  `}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className={`
                    w-12 h-12 rounded-xl flex items-center justify-center
                    ${isActive('/promotions') ? 'bg-blue-100' : 'bg-gray-100'}
                  `}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <span className="font-semibold text-base">Promotions</span>
                </Link>
              )}

              {/* Étudiants - Directeurs et formateurs seulement */}
              {(user.role === 'directeur' || user.role === 'formateur') && (
                <Link
                  to="/students"
                  className={`
                    flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors
                    ${isActive('/students') 
                      ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                      : 'hover:bg-gray-50 text-gray-700 border border-transparent'
                    }
                  `}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className={`
                    w-12 h-12 rounded-xl flex items-center justify-center
                    ${isActive('/students') ? 'bg-blue-100' : 'bg-gray-100'}
                  `}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10" />
                    </svg>
                  </div>
                  <span className="font-semibold text-base">Étudiants</span>
                </Link>
              )}
            </div>

            {/* Séparateur */}
            <div className="border-t border-gray-300 my-4"></div>

            {/* Profil et déconnexion mobile */}
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {getInitials(user.fullName)}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{user.fullName}</div>
                  <div className="text-sm text-gray-500">{getRoleLabel(user.role)}</div>
                </div>
              </div>
              
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="font-medium text-sm">Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Espace pour le contenu */}
      <div className="pt-16"></div>
    </>
  );
};

export default Navigation;