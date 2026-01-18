/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-refresh/only-export-components */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import MainLayout from './layouts/MainLayout';
import { ProtectedRoute, PublicRoute } from './components/auth/ProtectedRoute';
import './index.css';

// Import des pages
import Dashboard from './pages/Dashboard';
import CreateSpace from './pages/CreateSpace';
import Spaces from './pages/Spaces';
import NotFound from './pages/NotFound';
import SpaceDetails from './pages/SpaceDetails';
import Formateurs from './pages/Formateurs';
import Promotions from './pages/Promotions';
import Students from './pages/Students';
import CreateFormateur from './pages/CreateFormateur';
import CreatePromotion from './pages/CreatePromotion';
import CreateStudent from './pages/CreateStudent';
import UnauthorizedPage from './pages/Unauthorized';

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
    return requiredRole.map(r => normalizeRole(r)).includes(normalizedRole);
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
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de l'inscription");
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

function App() {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Route racine */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Routes publiques */}
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />

            
            {/* Routes protégées avec layout */}
            <Route element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              {/* Dashboard accessible à tous */}
              <Route path="/dashboard" element={<Dashboard />} />
              
              {/* Espaces */}
              <Route path="/spaces" element={<Spaces />} />
              <Route path="/space/:id" element={<SpaceDetails />} />
              
              {/* Routes réservées aux directeurs et formateurs */}
              <Route path="/create-space" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateSpace />
                </ProtectedRoute>
              } />
              
              <Route path="/formateurs" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <Formateurs />
                </ProtectedRoute>
              } />
              
              <Route path="/create-formateur" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateFormateur />
                </ProtectedRoute>
              } />
              
              <Route path="/edit-formateur/:id" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateFormateur />
                </ProtectedRoute>
              } />
              
              <Route path="/promotions" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <Promotions />
                </ProtectedRoute>
              } />
              
              <Route path="/create-promotion" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreatePromotion />
                </ProtectedRoute>
              } />
              
              <Route path="/edit-promotion/:id" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreatePromotion />
                </ProtectedRoute>
              } />
              
              <Route path="/students" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <Students />
                </ProtectedRoute>
              } />
              
              <Route path="/create-student" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateStudent />
                </ProtectedRoute>
              } />
              
              <Route path="/edit-student/:id" element={
                <ProtectedRoute requiredRole={['directeur', 'formateur']}>
                  <CreateStudent />
                </ProtectedRoute>
              } />
            </Route>
            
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