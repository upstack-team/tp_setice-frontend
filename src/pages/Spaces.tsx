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
  createdBy?: {
    id: number;
    fullName: string;
    email: string;
    role: string;
  };
  memberCount?: number;
}

const API_URL = 'http://localhost:3000';

// Fonction de validation des données
const validateSpaceData = (data: any): data is PedagogicalSpace => {
  return (
    data &&
    typeof data.id === 'number' &&
    typeof data.name === 'string' &&
    (data.status === 'active' || data.status === 'archived' || data.status === undefined)
  );
};

// Fonction de normalisation des dates
const normalizeDate = (dateInput: any): string => {
  if (!dateInput) {
    return new Date().toLocaleDateString('fr-FR');
  }
  
  try {
    let date: Date;
    
    if (typeof dateInput === 'string') {
      if (dateInput.includes('/')) {
        const parts = dateInput.split('/');
        if (parts.length === 3) {
          return dateInput;
        }
      }
      
      date = new Date(dateInput);
      
      if (isNaN(date.getTime())) {
        return new Date().toLocaleDateString('fr-FR');
      }
    } else if (dateInput instanceof Date) {
      date = dateInput;
    } else {
      return new Date().toLocaleDateString('fr-FR');
    }
    
    return date.toLocaleDateString('fr-FR');
  } catch {
    return new Date().toLocaleDateString('fr-FR');
  }
};

// Fonction pour parser les dates au format fr-FR pour le tri
const parseFrenchDate = (dateStr: string): number => {
  try {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`).getTime();
    }
  } catch {
  }
  return 0;
};

// Fonction pour extraire le token d'authentification
const getAuthToken = (): string | null => {
  // Essayer plusieurs sources pour le token
  const token = 
    localStorage.getItem('token') || 
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('authToken');
  
  return token;
};

const Spaces = () => {
  const [user, setUser] = useState<User | null>(null);
  const [spaces, setSpaces] = useState<PedagogicalSpace[]>([]);
  const [filteredSpaces, setFilteredSpaces] = useState<PedagogicalSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'archived'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'members' | 'date'>('date');
  const [error, setError] = useState<string>('');
  const [apiError, setApiError] = useState<string>('');
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();
  
  const { user: contextUser, token: contextToken, logout: contextLogout } = useAuthContext();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setApiError('');
      
      // Utiliser l'utilisateur du contexte ou localStorage
      let currentUser = contextUser;
      let token = contextToken || getAuthToken();
      
      if (!currentUser) {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          try {
            currentUser = JSON.parse(userStr);
          } catch (e) {
            console.error('Erreur parsing user:', e);
          }
        }
      }
      
      if (!currentUser || !token) {
        console.log('Pas d\'utilisateur ou token, redirection login');
        navigate('/login');
        return;
      }
      
      setUser(currentUser as User);
      
      console.log('Chargement des espaces depuis le backend...');
      console.log('Token disponible:', token ? 'Oui' : 'Non');
      
      // Utiliser l'endpoint correct basé sur votre réponse
      const endpoint = `${API_URL}/pedagogical-spaces`;
      
      console.log(`Appel API: ${endpoint}`);
      
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        // Important: Retirer credentials: 'include' pour éviter l'erreur CORS
        // credentials: 'include', // COMMENTÉ pour résoudre CORS
      });
      
      console.log('Réponse API status:', response.status);
      
      if (response.status === 401) {
        console.log('Token expiré, déconnexion...');
        if (contextLogout) {
          contextLogout();
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
        }
        navigate('/login');
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Erreur API:', response.status, errorText);
        
        // Si erreur CORS, donner une explication claire
        if (response.status === 0 || errorText.includes('CORS') || errorText.includes('Origin')) {
          setApiError('Erreur CORS: Le serveur bloque les requêtes depuis localhost:5173. Le backend doit configurer CORS pour autoriser cette origine.');
          throw new Error('Erreur CORS: Le serveur doit autoriser les requêtes depuis http://localhost:5173');
        }
        
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }

      const apiSpaces = await response.json();
      console.log('Données reçues de l\'API:', apiSpaces);
      
      // Transformer les données selon VOTRE structure
      const transformedSpaces: PedagogicalSpace[] = apiSpaces.map((space: any) => ({
        id: space.id,
        name: space.name || 'Sans nom',
        description: space.description || '',
        subject: space.subject || 'Non spécifié',
        members: space.memberCount || space.members?.length || 0,
        createdAt: normalizeDate(space.createdAt),
        status: 'active', // Par défaut actif, ajustez si vous avez un champ status
        createdBy: space.createdBy,
        memberCount: space.memberCount,
      }));
      
      console.log('Espaces transformés:', transformedSpaces);
      setSpaces(transformedSpaces);
      setFilteredSpaces(transformedSpaces);
      
      // Sauvegarder dans localStorage pour fallback
      try {
        localStorage.setItem('spaces', JSON.stringify(transformedSpaces));
        localStorage.setItem('lastApiSuccess', Date.now().toString());
      } catch (e) {
        console.error('Erreur sauvegarde localStorage:', e);
      }
      
      // Réinitialiser le compteur de tentatives en cas de succès
      setRetryCount(0);
      
    } catch (error: any) {
      console.error('Erreur chargement espaces:', error);
      
      const errorMessage = apiError || error.message || 'Impossible de charger les espaces depuis le serveur.';
      setError(errorMessage);
      
      // Incrémenter le compteur de tentatives
      setRetryCount(prev => prev + 1);
      
      // Fallback sur localStorage
      const savedSpaces = localStorage.getItem('spaces');
      if (savedSpaces) {
        try {
          const parsedSpaces = JSON.parse(savedSpaces);
          if (Array.isArray(parsedSpaces)) {
            setSpaces(parsedSpaces);
            setFilteredSpaces(parsedSpaces);
            console.log('Chargement depuis localStorage:', parsedSpaces.length, 'espaces');
          }
        } catch (parseError) {
          console.error('Erreur parsing localStorage:', parseError);
        }
      }
      
      // Si pas de données en localStorage ou après plusieurs échecs, utiliser les données par défaut
      if (spaces.length === 0 || retryCount > 2) {
        const defaultSpaces = getDefaultSpaces();
        setSpaces(defaultSpaces);
        setFilteredSpaces(defaultSpaces);
        console.log('Utilisation des espaces par défaut');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, contextToken, contextLogout, contextUser, retryCount]);

  const getDefaultSpaces = (): PedagogicalSpace[] => [
    { 
      id: 1, 
      name: 'algo', 
      subject: 'Algorithme',
      description: 'vos tp', 
      createdAt: '05/01/2026', 
      members: 1,
      status: 'active',
    },
    { 
      id: 2, 
      name: 'tp-genie', 
      subject: 'Genie logiciel',
      description: 'Espace pour vos tp de genie logiciel', 
      createdAt: '05/01/2026', 
      members: 1,
      status: 'active',
    },
    { 
      id: 3, 
      name: 'tp-logiciel', 
      subject: 'Genie logiciel',
      description: 'Espace pour vos tp de genie logiciel', 
      createdAt: '05/01/2026', 
      members: 0,
      status: 'active',
    },
    { 
      id: 4, 
      name: 'TP Génie Logiciel', 
      subject: 'Génie Logiciel',
      description: 'Espace pour vos TP', 
      createdAt: '05/01/2026', 
      members: 0,
      status: 'active',
    },
    { 
      id: 5, 
      name: 'tp_genie_logiciel sil3', 
      subject: 'Genie logiciel',
      description: 'Espace pour vos tp de genie logiciel', 
      createdAt: '05/01/2026', 
      members: 0,
      status: 'active',
    },
  ];

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    let result = [...spaces];
    
    if (filter !== 'all') {
      result = result.filter(space => space.status === filter);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(space => 
        space.name.toLowerCase().includes(term) ||
        (space.subject && space.subject.toLowerCase().includes(term)) ||
        (space.description && space.description.toLowerCase().includes(term))
      );
    }
    
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'members':
          return b.members - a.members;
        case 'date':
          const dateA = parseFrenchDate(a.createdAt);
          const dateB = parseFrenchDate(b.createdAt);
          return dateB - dateA;
        default:
          return 0;
      }
    });
    
    setFilteredSpaces(result);
  }, [searchTerm, filter, spaces, sortBy]);

  const handleLogout = () => {
    if (contextLogout) {
      contextLogout();
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('spaces');
    }
    navigate('/login');
  };

  const handleSelectSpace = (space: PedagogicalSpace) => {
    console.log('Sélection espace ID:', space.id, 'Nom:', space.name);
    if (!space || !space.id) {
      console.error('ID manquant pour l\'espace:', space);
      alert('Impossible d\'accéder à cet espace: ID manquant');
      return;
    }
    navigate(`/space/${space.id}`);
  };

  const handleRefresh = () => {
    setLoading(true);
    loadData();
  };

  const handleRetryWithCorsFix = () => {
    // Solution temporaire : utiliser un proxy CORS
    const corsProxyUrl = `https://cors-anywhere.herokuapp.com/${API_URL}/pedagogical-spaces`;
    console.log('Tentative avec proxy CORS:', corsProxyUrl);
    
    // Vous pouvez implémenter une logique alternative ici
    // Pour l'instant, on recharge normalement
    handleRefresh();
  };

  const getStats = () => ({
    total: spaces.length,
    active: spaces.filter(space => space.status === 'active').length,
    archived: spaces.filter(space => space.status === 'archived').length,
    totalMembers: spaces.reduce((sum, space) => sum + space.members, 0),
    averageMembers: spaces.length > 0 ? Math.round(spaces.reduce((sum, space) => sum + space.members, 0) / spaces.length) : 0
  });

  const stats = getStats();

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, { bg: string, text: string }> = {
      'Mathématiques': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Physique': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Histoire': { bg: 'bg-amber-100', text: 'text-amber-800' },
      'Informatique': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Biologie': { bg: 'bg-emerald-100', text: 'text-emerald-800' },
      'Chimie': { bg: 'bg-red-100', text: 'text-red-800' },
      'Philosophie': { bg: 'bg-pink-100', text: 'text-pink-800' },
      'Économie': { bg: 'bg-cyan-100', text: 'text-cyan-800' },
      'Littérature': { bg: 'bg-green-100', text: 'text-green-800' },
      'Algorithmique': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Algorithme': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Genie logiciel': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Génie Logiciel': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Algo': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
    };
    return colors[subject] || { bg: 'bg-gray-100', text: 'text-gray-800' };
  };

  if (loading && !user && spaces.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation onLogout={handleLogout} user={user} />
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-gray-600">Chargement des espaces...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navigation onLogout={handleLogout} user={user} />
      
      {error && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 m-4">
          <div className="flex">
            <div className="flex-1">
              <p className="text-sm text-yellow-700">{error}</p>
              <p className="text-xs text-yellow-600 mt-1">
                Affichage des données enregistrées localement.
                <button 
                  onClick={handleRefresh}
                  className="ml-2 text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Réessayer
                </button>
                {error.includes('CORS') && (
                  <button 
                    onClick={() => {
                      // Donner des instructions pour résoudre CORS
                      alert('Pour résoudre CORS:\n1. Modifiez votre backend pour ajouter CORS\n2. Ou utilisez un proxy de développement\n3. Contactez l\'administrateur du backend');
                    }}
                    className="ml-2 text-red-600 hover:text-red-800 font-medium"
                  >
                    Comment résoudre ?
                  </button>
                )}
              </p>
            </div>
            <button
              onClick={() => setError('')}
              className="ml-auto text-yellow-500 hover:text-yellow-700 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}
      
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center justify-center w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-md">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">Espaces pédagogiques</h1>
                  <p className="text-gray-600 mt-2">
                    {loading 
                      ? 'Chargement des données depuis le serveur...'
                      : error
                        ? 'Mode hors ligne - Données locales'
                        : user?.role === 'etudiant' 
                          ? 'Explorez les espaces disponibles et rejoignez la communauté'
                          : 'Gérez et supervisez tous les espaces pédagogiques'
                    }
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleRefresh}
                  className="px-5 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2 font-medium shadow-sm"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Actualiser
                </button>
                
                {(user?.role === 'directeur' || user?.role === 'formateur') && (
                  <button
                    onClick={() => navigate('/create-space')}
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg flex items-center gap-2 font-medium"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Nouvel espace
                  </button>
                )}
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-5 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2 font-medium shadow-sm"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Dashboard
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Total</span>
                <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500 mt-1">espaces</p>
            </div>
            
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Actifs</span>
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.active}</p>
              <p className="text-xs text-gray-500 mt-1">en activité</p>
            </div>
            
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Archivés</span>
                <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.archived}</p>
              <p className="text-xs text-gray-500 mt-1">espaces</p>
            </div>
            
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Membres</span>
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalMembers}</p>
              <p className="text-xs text-gray-500 mt-1">participants</p>
            </div>
            
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Moyenne</span>
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.averageMembers}</p>
              <p className="text-xs text-gray-500 mt-1">membres/espace</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex-1">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Rechercher un espace, une matière..."
                    className="block w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <div className="flex bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                      filter === 'all'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Tous
                  </button>
                  <button
                    onClick={() => setFilter('active')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                      filter === 'active'
                        ? 'bg-white text-green-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Actifs
                  </button>
                  <button
                    onClick={() => setFilter('archived')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                      filter === 'archived'
                        ? 'bg-white text-yellow-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Archivés
                  </button>
                </div>
                
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="appearance-none bg-white border border-gray-300 rounded-xl pl-4 pr-10 py-3.5 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
                  >
                    <option value="date">Trier par date</option>
                    <option value="name">Trier par nom</option>
                    <option value="members">Trier par membres</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            
            {(searchTerm || filter !== 'all') && (
              <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-gray-200">
                {searchTerm && (
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                    Recherche : "{searchTerm}"
                    <button
                      onClick={() => setSearchTerm('')}
                      className="ml-2 text-indigo-600 hover:text-indigo-800"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
                {filter !== 'all' && (
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Filtre : {filter === 'active' ? 'Actifs' : 'Archivés'}
                    <button
                      onClick={() => setFilter('all')}
                      className="ml-2 text-gray-600 hover:text-gray-800"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilter('all');
                    setSortBy('date');
                  }}
                  className="text-sm text-gray-600 hover:text-gray-900 font-medium"
                >
                  Tout effacer
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {filteredSpaces.length} espace{filteredSpaces.length !== 1 ? 's' : ''} trouvé{filteredSpaces.length !== 1 ? 's' : ''}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {loading 
                      ? 'Chargement...' 
                      : error
                        ? 'Données locales'
                        : searchTerm 
                          ? `Résultats pour "${searchTerm}"`
                          : 'Tous les espaces pédagogiques'
                    }
                  </p>
                </div>
                
                {!loading && filteredSpaces.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Cliquez sur un espace pour voir les détails
                  </div>
                )}
              </div>
            </div>
            
            <div className="p-6">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="animate-pulse">
                      <div className="h-24 bg-gray-200 rounded-xl"></div>
                    </div>
                  ))}
                </div>
              ) : filteredSpaces.length > 0 ? (
                <div className="space-y-4">
                  {filteredSpaces.map((space) => {
                    if (!space || !space.id) {
                      console.error('Espace sans ID ignoré:', space);
                      return null;
                    }
                    
                    const subjectColor = getSubjectColor(space.subject);
                    
                    return (
                      <div
                        key={space.id}
                        onClick={() => handleSelectSpace(space)}
                        className="group p-6 bg-gradient-to-r from-white to-gray-50 rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md cursor-pointer transition-all duration-300"
                      >
                        <div className="flex flex-col md:flex-row md:items-center gap-6">
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors">
                                  {space.name}
                                </h3>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${subjectColor.bg} ${subjectColor.text}`}>
                                    {space.subject}
                                  </span>
                                  {space.createdBy && (
                                    <span className="text-xs text-gray-500">
                                      par {space.createdBy.fullName}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                space.status === 'active' 
                                  ? 'bg-green-100 text-green-800 border border-green-200' 
                                  : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                              }`}>
                                {space.status === 'active' ? 'Actif' : 'Archivé'}
                              </div>
                            </div>
                            
                            {space.description && (
                              <p className="text-gray-700 mt-3 line-clamp-2">
                                {space.description}
                              </p>
                            )}
                            
                            <div className="flex flex-wrap gap-4 mt-4">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10" />
                                </svg>
                                {space.members} membre{space.members !== 1 ? 's' : ''}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Créé le {space.createdAt}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex-shrink-0">
                            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium group-hover:bg-indigo-100 group-hover:text-indigo-700">
                              Voir les détails
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-2xl mb-6">
                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 115.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun résultat trouvé</h3>
                  <p className="text-gray-600 max-w-md mx-auto mb-6">
                    {searchTerm 
                      ? `Aucun espace ne correspond à "${searchTerm}". Essayez d'autres termes ou consultez tous les espaces.`
                      : 'Il n\'y a aucun espace pédagogique disponible pour le moment.'
                    }
                  </p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setFilter('all');
                      }}
                      className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      {searchTerm ? 'Effacer la recherche' : 'Actualiser'}
                    </button>
                    {(user?.role === 'directeur' || user?.role === 'formateur') && (
                      <button
                        onClick={() => navigate('/create-space')}
                        className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 font-medium"
                      >
                        Créer un espace
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {filteredSpaces.length > 0 && !loading && (
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm text-gray-600">
                  <div>
                    Affichage de {Math.min(filteredSpaces.length, 10)} sur {filteredSpaces.length} espaces
                  </div>
                  {filteredSpaces.length > 10 && (
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                        Précédent
                      </button>
                      <button className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                        Suivant
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Spaces;