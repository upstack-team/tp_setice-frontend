/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { useAuthContext } from '../App';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'directeur' | 'formateur' | 'etudiant';
}

interface PedagogicalSpace {
  id: number;
  name: string;
  description: string;
  subject: string;
  members: number;
  createdAt: string;
  status: 'active' | 'archived';
}

const API_URL = 'http://localhost:3000';

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [recentSpaces, setRecentSpaces] = useState<PedagogicalSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSpaces: 0,
    totalMembers: 0,
    totalSubjects: 0,
    activeSpaces: 0
  });
  const navigate = useNavigate();
  
  const { token: contextToken, logout: contextLogout } = useAuthContext();

  const loadData = useCallback(async () => {
    console.log('Chargement des données du dashboard...');
    
    const userStr = localStorage.getItem('user');
    const token = contextToken || localStorage.getItem('token') || localStorage.getItem('authToken');
    
    if (!userStr || !token) {
      console.log('Pas de token ou utilisateur, redirection login');
      navigate('/login');
      return;
    }

    try {
      const userData: User = JSON.parse(userStr);
      setUser(userData);
      console.log('Utilisateur chargé:', userData.email);

      const response = await fetch(`${API_URL}/pedagogical-spaces`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Réponse API status:', response.status);

      if (response.status === 401) {
        console.log('Token expiré, déconnexion...');
        if (contextLogout) {
          contextLogout();
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('authToken');
        }
        navigate('/login');
        return;
      }

      if (response.ok) {
        const spacesData = await response.json();
        console.log('Données reçues de l\'API:', spacesData);
        
        const transformedSpaces = spacesData.map((space: any) => ({
          id: space.id,
          name: space.name,
          description: space.description || '',
          subject: space.subject || 'Non spécifié',
          members: space.memberCount || space.members || 0,
          createdAt: space.createdAt 
            ? new Date(space.createdAt).toLocaleDateString('fr-FR')
            : new Date().toLocaleDateString('fr-FR'),
          status: 'active' as const,
        }));
        
        console.log('Espaces transformés:', transformedSpaces);
        
        const sortedSpaces = [...transformedSpaces].sort((a, b) => {
          return new Date(b.createdAt.split('/').reverse().join('-')).getTime() - 
                 new Date(a.createdAt.split('/').reverse().join('-')).getTime();
        });
        
        setRecentSpaces(sortedSpaces.slice(0, 3));
        
        const uniqueSubjects = new Set(transformedSpaces.map((space: { subject: any; }) => space.subject));
        const totalMembers = transformedSpaces.reduce((sum: any, space: { members: any; }) => sum + space.members, 0);
        
        setStats({
          totalSpaces: transformedSpaces.length,
          totalMembers: totalMembers,
          totalSubjects: uniqueSubjects.size,
          activeSpaces: transformedSpaces.filter((space: { status: string; }) => space.status === 'active').length
        });
        
        localStorage.setItem('spaces', JSON.stringify(transformedSpaces));
        
      } else {
        console.warn('Erreur API, fallback sur données locales');
        const savedSpaces = localStorage.getItem('spaces');
        if (savedSpaces) {
          const parsedSpaces = JSON.parse(savedSpaces);
          const sortedSpaces = [...parsedSpaces].sort((a, b) => {
            return new Date(b.createdAt.split('/').reverse().join('-')).getTime() - 
                   new Date(a.createdAt.split('/').reverse().join('-')).getTime();
          });
          setRecentSpaces(sortedSpaces.slice(0, 3));
          
          const uniqueSubjects = new Set(parsedSpaces.map((space: { subject: any; }) => space.subject));
          const totalMembers = parsedSpaces.reduce((sum: any, space: { members: any; }) => sum + space.members, 0);
          
          setStats({
            totalSpaces: parsedSpaces.length,
            totalMembers: totalMembers,
            totalSubjects: uniqueSubjects.size,
            activeSpaces: parsedSpaces.filter((space: { status: string; }) => space.status === 'active').length
          });
        }
      }
    } catch (error) {
      console.error('Erreur chargement données:', error);
      const defaultSpaces = [
        {
          id: 1,
          name: 'Espace de démonstration',
          description: 'Espace créé automatiquement pour le test',
          subject: 'Général',
          members: 1,
          createdAt: new Date().toLocaleDateString('fr-FR'),
          status: 'active' as const
        }
      ];
      
      setRecentSpaces(defaultSpaces);
      setStats({
        totalSpaces: 1,
        totalMembers: 1,
        totalSubjects: 1,
        activeSpaces: 1
      });
    } finally {
      setLoading(false);
    }
  }, [navigate, contextToken, contextLogout]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = () => {
    if (contextLogout) {
      contextLogout();
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('authToken');
      localStorage.removeItem('isAuthenticated');
    }
    navigate('/login');
  };

  const getRoleLabel = (role: string) => {
    const labels: { [key: string]: string } = {
      directeur: 'Directeur',
      formateur: 'Formateur',
      etudiant: 'Étudiant'
    };
    return labels[role] || role;
  };

  const getRoleColor = (role: string) => {
    const colors: { [key: string]: string } = {
      directeur: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      formateur: 'bg-purple-100 text-purple-800 border-purple-200',
      etudiant: 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[role] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, { bg: string, text: string }> = {
      'Mathématiques': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Informatique': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Histoire': { bg: 'bg-amber-100', text: 'text-amber-800' },
      'Physique': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Chimie': { bg: 'bg-red-100', text: 'text-red-800' },
      'Biologie': { bg: 'bg-emerald-100', text: 'text-emerald-800' },
      'Philosophie': { bg: 'bg-pink-100', text: 'text-pink-800' },
      'Économie': { bg: 'bg-cyan-100', text: 'text-cyan-800' },
      'Littérature': { bg: 'bg-green-100', text: 'text-green-800' },
    };
    return colors[subject] || { bg: 'bg-gray-100', text: 'text-gray-800' };
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation onLogout={handleLogout} user={user} />
      
      <main className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="w-full">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Tableau de bord</h1>
              <p className="text-gray-600 text-sm sm:text-base">
                {loading ? 'Chargement des données...' : 'Bienvenue dans votre espace pédagogique'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border ${getRoleColor(user.role)}`}>
                {getRoleLabel(user.role)}
              </div>
              <div className="text-xs sm:text-sm text-gray-500 truncate max-w-[200px] sm:max-w-none">
                {user.email}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 md:mb-8">
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-indigo-100 p-2 sm:p-3 rounded-lg">
                <svg className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Espaces actifs</p>
                <p className="text-xl sm:text-2xl font-semibold text-gray-900">{stats.activeSpaces}</p>
                <p className="text-xs text-gray-500 mt-1">
                  sur {stats.totalSpaces} au total
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 p-2 sm:p-3 rounded-lg">
                <svg className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Membres actifs</p>
                <p className="text-xl sm:text-2xl font-semibold text-gray-900">{stats.totalMembers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  dans tous les espaces
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 p-2 sm:p-3 rounded-lg">
                <svg className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Matières</p>
                <p className="text-xl sm:text-2xl font-semibold text-gray-900">{stats.totalSubjects}</p>
                <p className="text-xs text-gray-500 mt-1">
                  différentes enseignées
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 p-2 sm:p-3 rounded-lg">
                <svg className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-xs sm:text-sm font-medium text-gray-600">Derniers espaces</p>
                <p className="text-xl sm:text-2xl font-semibold text-gray-900">{recentSpaces.length}</p>
                <p className="text-xs text-gray-500 mt-1">
                  affichés ci-dessous
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6 md:mb-8">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-3 sm:mb-4">Actions rapides</h2>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            {(user.role === 'directeur' || user.role === 'formateur') && (
              <button
                onClick={() => navigate('/create-space')}
                className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center sm:justify-start"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm sm:text-base">Créer un espace pédagogique</span>
              </button>
            )}
            
            <button
              onClick={() => navigate('/spaces')}
              className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center sm:justify-start"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span className="text-sm sm:text-base">Voir tous les espaces</span>
            </button>
            
            {user.role === 'etudiant' && (
              <button
                onClick={() => navigate('/spaces')}
                className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center sm:justify-start"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span className="text-sm sm:text-base">Rejoindre un espace</span>
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Espaces récents</h2>
            <button
              onClick={() => navigate('/spaces')}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium self-end sm:self-auto"
            >
              Voir tout →
            </button>
          </div>
          
          {loading ? (
            <div className="text-center py-6 sm:py-8">
              <div className="inline-block animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-t-2 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-gray-600 text-sm sm:text-base">Chargement des espaces...</p>
            </div>
          ) : recentSpaces.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {recentSpaces.map((space) => {
                if (!space || !space.id) {
                  console.error('Espace sans ID ignoré:', space);
                  return null;
                }
                
                const subjectColor = getSubjectColor(space.subject);
                
                return (
                  <div
                    key={space.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer group"
                    onClick={() => {
                      if (space && space.id) {
                        navigate(`/space/${space.id}`);
                      } else {
                        console.error('Impossible de naviguer: espace sans ID');
                        alert('Cet espace n\'a pas d\'ID valide');
                      }
                    }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate flex-1">
                        {space.name}
                      </h3>
                      <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${subjectColor.bg} ${subjectColor.text}`}>
                        {space.subject}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-2">{space.description}</p>
                    <div className="flex justify-between items-center text-xs sm:text-sm">
                      <div className="flex items-center text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10" />
                        </svg>
                        <span>{space.members} membres</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Créé le {space.createdAt}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <button className="w-full text-xs text-indigo-600 hover:text-indigo-700 font-medium group-hover:underline">
                        Accéder à l'espace →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <p className="text-gray-500 text-sm sm:text-base mb-4 mt-2">Aucun espace disponible</p>
              {(user.role === 'directeur' || user.role === 'formateur') && (
                <button
                  onClick={() => navigate('/create-space')}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm sm:text-base"
                >
                  Créer votre premier espace
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;