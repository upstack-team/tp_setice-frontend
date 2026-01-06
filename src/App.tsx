/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-refresh/only-export-components */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateSpace from './pages/CreateSpace';
import Spaces from './pages/Spaces';
import NotFound from './pages/NotFound';
import './index.css';
import SpaceDetails from './pages/SpaceDetails';
import Formateurs from './pages/Formateurs';
import Promotions from './pages/Promotions';
import Students from './pages/Students';
import CreateFormateur from './pages/CreateFormateur';
import CreatePromotion from './pages/CreatePromotion';
import CreateStudent from './pages/CreateStudent';

// Types pour l'utilisateur
export interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

// Interface du contexte
interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (userData: {
    email: string;
    password: string;
    fullName: string;
    role?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  isAuthenticated: boolean;
}

// Fonction pour normaliser les rôles
export const normalizeRole = (role: string): string => {
  const roleMapping: Record<string, string> = {
    'directeur': 'directeur',
    'formateur': 'formateur',
    'etudiant': 'etudiant',
    'étudiant': 'etudiant',
    'director': 'directeur',
    'trainer': 'formateur',
    'student': 'etudiant'
  };
  return roleMapping[role.toLowerCase()] || role;
};

// Fonction pour vérifier les permissions
export const hasPermission = (userRole: string, requiredRole: string | string[] | ((role: string) => boolean)): boolean => {
  const normalizedRole = normalizeRole(userRole);
  
  if (typeof requiredRole === 'function') {
    return requiredRole(normalizedRole);
  }
  
  if (Array.isArray(requiredRole)) {
    return requiredRole.includes(normalizedRole);
  }
  
  return normalizedRole === normalizeRole(requiredRole);
};

// Création du contexte
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook pour utiliser le contexte
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};

// Gestion de l'authentification
const useAuth = (): AuthContextType => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');
      
      if (storedUser && storedToken) {
        try {
          const userData: User = JSON.parse(storedUser);
          setUser(userData);
          setToken(storedToken);
        } catch (error) {
          console.error('Erreur de parsing du user:', error);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Identifiants incorrects');
      }

      const normalizedRole = normalizeRole(data.user.role || 'etudiant');
      
      const userData: User = {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.fullName,
        role: normalizedRole
      };
      
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setToken(data.access_token);
      
      return { success: true };
    } catch (error) {
      console.error('Erreur de connexion:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erreur de connexion' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
  };

  const register = async (userData: {
    email: string;
    password: string;
    fullName: string;
    role?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de l'inscription");
      }

      return { success: true };
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "Erreur d'inscription" 
      };
    }
  };

  return {
    user,
    token,
    loading,
    login,
    logout,
    register,
    isAuthenticated: !!user && !!token,
  };
};

// Composant pour protéger les routes
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string | string[] | ((role: string) => boolean);
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, loading, isAuthenticated } = useAuthContext();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user) {
    const hasAccess = hasPermission(user.role, requiredRole);
    if (!hasAccess) {
      console.warn(`Accès refusé: ${user.role} n'a pas la permission pour cette page`);
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
};

// Composant pour les routes publiques
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuthContext();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// Page non autorisée
const UnauthorizedPage = () => {
  const { logout, user } = useAuthContext();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H9m3-6a3 3 0 110-6 3 3 0 010 6z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Accès non autorisé</h1>
        <p className="text-gray-600 mb-4">
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
        </p>
        {user && (
          <p className="text-gray-500 mb-6">
            Rôle actuel: <span className="font-medium">{user.role}</span>
          </p>
        )}
        <div className="space-x-4">
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Retour au dashboard
          </button>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  );
};

// Page d'inscription
const RegisterPage = () => {
  const { register } = useAuthContext();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    role: 'etudiant' as string
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    const result = await register({
      email: formData.email,
      password: formData.password,
      fullName: formData.fullName,
      role: formData.role
    });
    setLoading(false);

    if (result.success) {
      alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
      window.location.href = '/login';
    } else {
      setError(result.error || "Erreur lors de l'inscription");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Créer un compte
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Ou{' '}
            <a href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              connectez-vous à votre compte existant
            </a>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="fullName" className="sr-only">Nom complet</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Nom complet"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            <div>
              <label htmlFor="email" className="sr-only">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Adresse email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <label htmlFor="role" className="sr-only">Rôle</label>
              <select
                id="role"
                name="role"
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option value="etudiant">Étudiant</option>
                <option value="formateur">Formateur</option>
                <option value="directeur">Directeur</option>
              </select>
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Mot de passe"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="sr-only">Confirmer le mot de passe</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Confirmer le mot de passe"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Inscription en cours...' : "S'inscrire"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

function App() {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Route racine */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            {/* Route login */}
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            
            {/* Route register */}
            <Route 
              path="/register" 
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              } 
            />
            
            {/* Routes protégées */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/create-space" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateSpace />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/spaces" 
              element={
                <ProtectedRoute>
                  <Spaces />
                </ProtectedRoute>
              } 
            />
            
            {/* Route SpaceDetails */}
            <Route 
              path="/space/:id" 
              element={
                <ProtectedRoute>
                  <SpaceDetails />
                </ProtectedRoute>
              } 
            />
            
            {/* Routes de gestion des formateurs, promotions, étudiants */}
            <Route 
              path="/formateurs" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <Formateurs />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/promotions" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <Promotions />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/students" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <Students />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/create-formateur" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateFormateur />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/create-promotion" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreatePromotion />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/create-student" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateStudent />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/edit-formateur/:id" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateFormateur />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/edit-promotion/:id" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreatePromotion />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/edit-student/:id" 
              element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateStudent />
                </ProtectedRoute>
              } 
            />
            
            {/* Routes spéciales */}
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            
            {/* Route 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;