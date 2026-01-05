/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import SpaceForm from '../components/SpaceForm';
import { type SpaceFormData } from '../types';
import { type PedagogicalSpace } from "../types/PedagogicalSpace";
import { useAuthContext } from '../App';
import { apiService } from '../services/api';

const CreateSpace = () => {
  const [userRole, setUserRole] = useState<string>('etudiant');
  const [spaces, setSpaces] = useState<PedagogicalSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  // Charger les espaces depuis le backend
  const loadData = useCallback(async () => {
    if (!user) {
      setUserRole('etudiant');
      setLoading(false);
      return;
    }

    setUserRole(user.role || 'etudiant');
    
    try {
      console.log('Chargement des espaces depuis le backend...');
      
      const spacesData = await apiService.getSpaces();
      console.log('Espaces chargés:', spacesData);
      
      setSpaces(spacesData);
      
    } catch (error) {
      console.error('Erreur chargement backend:', error);
      setErrorMessage('Impossible de charger les espaces. Vérifiez votre connexion.');
      
      // Fallback: charger depuis localStorage
      const savedSpaces = localStorage.getItem('spaces');
      if (savedSpaces) {
        try {
          const parsedSpaces = JSON.parse(savedSpaces);
          setSpaces(parsedSpaces);
        } catch (parseError) {
          console.error('Erreur parsing local:', parseError);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getDefaultSpaces = useCallback(() => [
    { 
      id: 1, 
      name: 'Mathématiques Avancées', 
      subject: 'Mathématiques', 
      description: 'Espace pour les étudiants avancés en mathématiques', 
      createdAt: '15/01/2024', 
      members: 42,
      status: 'active' as const,
      lastActivity: '2024-03-20T14:30:00',
      professor: 'Dr. Martin Dubois'
    },
    { 
      id: 2, 
      name: 'Physique Quantique', 
      subject: 'Physique', 
      description: 'Cours de physique moderne et avancée', 
      createdAt: '10/01/2024', 
      members: 28,
      status: 'active' as const,
      lastActivity: '2024-03-19T09:15:00',
      professor: 'Pr. Sophie Lambert'
    },
  ], []);

  const stats = useMemo(() => {
    const totalMembers = spaces.reduce((sum, space) => sum + space.members, 0);
    const avgMembers = spaces.length > 0 ? Math.round(totalMembers / spaces.length) : 0;
    
    return {
      total: spaces.length,
      totalMembers,
      avgMembers,
      active: spaces.filter(s => s.status === 'active').length,
      archived: spaces.filter(s => s.status === 'archived').length,
    };
  }, [spaces]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // FONCTION CRUCIALE: Créer un espace avec validation des doublons
  const handleCreateSpace = async (formData: SpaceFormData) => {
    setErrorMessage('');
    setIsSubmitting(true);
    
    console.log('🚀 Tentative création espace:', formData);

    try {
      // 1. Validation côté frontend
      if (!formData.name || formData.name.trim().length < 3) {
        throw new Error('Le nom doit contenir au moins 3 caractères');
      }

      if (!formData.subject || formData.subject.trim().length < 3) {
        throw new Error('Le sujet doit contenir au moins 3 caractères');
      }

      // 2. Vérification locale des doublons (pour UX immédiate)
      const localDuplicate = spaces.some(space => 
        space.name.toLowerCase().trim() === formData.name.toLowerCase().trim()
      );
      
      if (localDuplicate) {
        throw new Error(`Un espace avec le nom "${formData.name}" existe déjà dans votre liste.`);
      }

      // 3. Appel API au backend
      console.log('📤 Envoi des données au backend...');
      const response = await apiService.createSpace(formData);

      console.log('✅ Réponse du backend:', response);

      // 4. Mettre à jour l'état local
      const newSpace: PedagogicalSpace = {
        id: response.space.id,
        name: response.space.name,
        subject: response.space.subject,
        description: response.space.description || '',
        createdAt: new Date(response.space.createdAt).toLocaleDateString('fr-FR'),
        members: response.space.memberCount || 0,
        status: 'active' as const,
        lastActivity: response.space.updatedAt || new Date().toISOString(),
        professor: response.space.createdBy?.fullName || 'À définir',
      };

      const updatedSpaces = [newSpace, ...spaces];
      setSpaces(updatedSpaces);
      
      setSuccessMessage(`✅ L'espace "${formData.name}" a été créé avec succès !`);
      
      // Stocker aussi localement pour le fallback
      localStorage.setItem('spaces', JSON.stringify(updatedSpaces));

      setTimeout(() => {
        setSuccessMessage('');
        // Rediriger vers la page des espaces après 2 secondes
        setTimeout(() => navigate('/spaces'), 2000);
      }, 3000);

    } catch (error) {
      console.error('❌ Erreur création espace:', error);
      
      const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue lors de la création';
      setErrorMessage(errorMsg);
      
      // Garder le message d'erreur pendant 5 secondes
      setTimeout(() => {
        setErrorMessage('');
      }, 5000);

    } finally {
      setIsSubmitting(false);
    }
  };

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, { bg: string, text: string, border: string }> = {
      'Mathématiques': { bg: 'bg-gradient-to-r from-blue-50 to-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
      'Physique': { bg: 'bg-gradient-to-r from-purple-50 to-purple-100', text: 'text-purple-700', border: 'border-purple-200' },
      'Histoire': { bg: 'bg-gradient-to-r from-amber-50 to-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
      'Informatique': { bg: 'bg-gradient-to-r from-indigo-50 to-indigo-100', text: 'text-indigo-700', border: 'border-indigo-200' },
      'Biologie': { bg: 'bg-gradient-to-r from-emerald-50 to-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
      'Chimie': { bg: 'bg-gradient-to-r from-red-50 to-red-100', text: 'text-red-700', border: 'border-red-200' },
      'Philosophie': { bg: 'bg-gradient-to-r from-pink-50 to-pink-100', text: 'text-pink-700', border: 'border-pink-200' },
      'Économie': { bg: 'bg-gradient-to-r from-cyan-50 to-cyan-100', text: 'text-cyan-700', border: 'border-cyan-200' },
      'Littérature': { bg: 'bg-gradient-to-r from-green-50 to-green-100', text: 'text-green-700', border: 'border-green-200' },
    };
    return colors[subject] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
  };

  // Composant d'erreur
  const ErrorAlert = () => {
    if (!errorMessage) return null;
    
    return (
      <div className="animate-slideDown fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
        <div className="bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-xl p-5 shadow-lg max-w-md">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-500 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="ml-4 flex-1">
              <h3 className="text-sm font-semibold text-red-900">Erreur</h3>
              <p className="text-red-700 text-sm mt-0.5">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage('')}
              className="text-red-500 hover:text-red-700 transition-colors ml-4"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
            <p className="text-gray-600">Chargement des données...</p>
          </div>
        </div>
      </div>
    );
  }

  if (userRole !== 'directeur' && userRole !== 'formateur') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation onLogout={handleLogout} user={user} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-red-50 to-red-100 rounded-3xl mb-8">
              <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m0 0v2m0-2h2m-2 0H9m3-6a3 3 0 110-6 3 3 0 010 6z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Accès restreint</h1>
            <p className="text-gray-600 text-lg mb-10 max-w-md mx-auto">
              Seuls les directeurs et formateurs peuvent créer des espaces pédagogiques.
            </p>
            <p className="text-gray-500 mb-4">Votre rôle: {userRole}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
            >
              Retour au tableau de bord
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation onLogout={handleLogout} user={user} />
      
      {/* Message d'erreur */}
      <ErrorAlert />
      
      {/* Message de succès */}
      {successMessage && (
        <div className="animate-slideDown fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl p-5 shadow-lg max-w-md">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-sm font-semibold text-emerald-900">Succès !</h3>
                <p className="text-emerald-700 text-sm mt-0.5">{successMessage}</p>
                <p className="text-emerald-600 text-xs mt-1">Redirection dans 2 secondes...</p>
              </div>
              <button
                onClick={() => setSuccessMessage('')}
                className="text-emerald-500 hover:text-emerald-700 transition-colors ml-4"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Créer un espace pédagogique</h1>
              <p className="mt-2 text-gray-600">
                {userRole === 'directeur' 
                  ? 'Créez un nouvel espace collaboratif pour votre établissement'
                  : 'Lancez un nouvel espace d\'apprentissage pour vos étudiants'
                }
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/spaces')}
                className="inline-flex items-center gap-2 px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                Voir les espaces
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Form Header */}
              <div className="bg-gradient-to-r from-indigo-50 to-white px-8 py-6 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Nouvel espace pédagogique</h2>
                    <p className="text-gray-600 mt-1">
                      {isSubmitting ? 'Création en cours...' : 'Remplissez les informations ci-dessous'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="p-8">
                <SpaceForm 
                  onSubmit={handleCreateSpace} 
                  existingSpaces={spaces}
                  isSubmitting={isSubmitting}
                />
                
                {/* Note de validation */}
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start">
                    <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm text-blue-800 font-medium">Validation des données</p>
                      <p className="text-xs text-blue-600 mt-1">
                        Le backend vérifie également que le nom est unique. 
                        Si un espace avec le même nom existe déjà, une erreur sera affichée.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            {/* Stats Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Votre activité</h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Espaces créés</span>
                    <span className="text-sm font-bold text-indigo-600">{stats.total}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((stats.total / 10) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Membres totaux</span>
                    <span className="text-sm font-bold text-green-600">{stats.totalMembers}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${Math.min((stats.totalMembers / 100) * 100, 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-700">{stats.total}</div>
                    <div className="text-sm text-blue-600 mt-1">Espaces</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-700">{stats.totalMembers}</div>
                    <div className="text-sm text-green-600 mt-1">Membres</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Spaces - SECTION MODIFIÉE */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Derniers espaces</h3>
                  <button
                    onClick={() => navigate('/spaces')}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-medium transition-colors hover:underline"
                  >
                    Tout voir →
                  </button>
                </div>
              </div>

              <div className="p-4">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse">
                        <div className="h-16 bg-gray-200 rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : spaces.slice(0, 3).length > 0 ? (
                  <div className="space-y-4">
                    {spaces.slice(0, 3).map((space) => {
                      const subjectColor = getSubjectColor(space.subject || '');
                      
                      return (
                        <div
                          key={space.id}
                          // SUPPRIMÉ: onClick={() => handleSelectSpace(space)}
                          className="group p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 transition-all duration-200"
                          // SUPPRIMÉ: cursor-pointer hover:border-indigo-300 hover:shadow-sm
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900 text-sm line-clamp-1">
                                {space.name}
                              </h4>
                              <div className="flex items-center space-x-2 mt-2">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${subjectColor.bg} ${subjectColor.text}`}>
                                  {space.subject}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {space.members} membres
                                </span>
                              </div>
                              <div className="mt-3 flex items-center justify-between">
                                <span className="text-xs text-gray-500">
                                  Créé le {space.createdAt}
                                </span>
                                {/* SUPPRIMÉ: L'icône de flèche au survol */}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-4">
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>
                    <p className="text-gray-500 text-sm">Aucun espace créé</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateSpace;