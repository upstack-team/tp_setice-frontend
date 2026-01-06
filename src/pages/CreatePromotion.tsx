import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { useAuthContext } from '../App';
import { apiService } from '../services/api';
import type { PromotionFormData } from '../types';

const CreatePromotion = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  
  const [formData, setFormData] = useState<PromotionFormData>({
    name: '',
    year: new Date().getFullYear().toString(),
    description: '',
    startDate: '',
    endDate: '',
    formateurId: undefined,
  });
  
  const [formateurs, setFormateurs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  useEffect(() => {
    loadFormateurs();
    if (isEdit && id) {
      loadPromotionData(id);
    }
  }, [id, isEdit]);

  const loadFormateurs = async () => {
    try {
      const data = await apiService.getFormateurs();
      setFormateurs(data.filter(f => f.isActive));
    } catch (error) {
      console.error('Erreur chargement formateurs:', error);
    }
  };

  const loadPromotionData = async (promotionId: string) => {
    try {
      setLoading(true);
      const promotion = await apiService.getPromotionById(promotionId);
      setFormData({
        name: promotion.name,
        year: promotion.year,
        description: promotion.description || '',
        startDate: promotion.startDate,
        endDate: promotion.endDate,
        formateurId: promotion.formateurId,
      });
    } catch (error) {
      console.error('Erreur chargement promotion:', error);
      setErrorMessage('Impossible de charger les données de la promotion');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      setErrorMessage('Le nom de la promotion est obligatoire');
      return;
    }
    
    if (!formData.startDate || !formData.endDate) {
      setErrorMessage('Les dates de début et fin sont obligatoires');
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setErrorMessage('La date de début doit être antérieure à la date de fin');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      if (isEdit && id) {
        await apiService.updatePromotion(id, formData);
        setSuccessMessage('✅ Promotion mise à jour avec succès !');
      } else {
        await apiService.createPromotion(formData);
        setSuccessMessage('✅ Promotion créée avec succès !');
      }

      // Rediriger après succès
      setTimeout(() => {
        navigate('/promotions');
      }, 2000);

    } catch (error: any) {
      setErrorMessage(error.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user || (user.role !== 'directeur' && user.role !== 'formateur')) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation onLogout={handleLogout} user={user} />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Accès restreint</h1>
            <p className="text-gray-600">Seuls les directeurs et formateurs peuvent accéder à cette page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation onLogout={handleLogout} user={user} />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEdit ? 'Modifier la promotion' : 'Créer une nouvelle promotion'}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEdit 
                  ? 'Modifiez les informations de la promotion'
                  : 'Remplissez les informations pour créer une nouvelle promotion'
                }
              </p>
            </div>
            
            <button
              onClick={() => navigate('/promotions')}
              className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Retour aux promotions
            </button>
          </div>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-700">{successMessage}</p>
          </div>
        )}
        
        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{errorMessage}</p>
          </div>
        )}

        {/* Formulaire */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de la promotion *
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Ex: Promotion 2024-2025"
                  required
                  disabled={loading || submitting}
                />
              </div>

              <div>
                <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-2">
                  Année scolaire *
                </label>
                <input
                  type="text"
                  id="year"
                  value={formData.year}
                  onChange={(e) => setFormData({...formData, year: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Ex: 2024-2025"
                  required
                  disabled={loading || submitting}
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Description de la promotion..."
                disabled={loading || submitting}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Date de début *
                </label>
                <input
                  type="date"
                  id="startDate"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                  disabled={loading || submitting}
                />
              </div>

              <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Date de fin *
                </label>
                <input
                  type="date"
                  id="endDate"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                  disabled={loading || submitting}
                />
              </div>
            </div>

            <div>
              <label htmlFor="formateurId" className="block text-sm font-medium text-gray-700 mb-2">
                Formateur principal (optionnel)
              </label>
              <select
                id="formateurId"
                value={formData.formateurId || ''}
                onChange={(e) => setFormData({...formData, formateurId: e.target.value ? parseInt(e.target.value) : undefined})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                disabled={loading || submitting}
              >
                <option value="">Sélectionner un formateur...</option>
                {formateurs.map((formateur) => (
                  <option key={formateur.id} value={formateur.id}>
                    {formateur.fullName} - {formateur.specialty}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <button
                type="submit"
                disabled={loading || submitting}
                className={`w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg font-medium shadow-sm hover:shadow-md transition-all duration-200 ${
                  (loading || submitting) ? 'opacity-50 cursor-not-allowed' : 'hover:from-indigo-700 hover:to-indigo-800'
                }`}
              >
                {submitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    {isEdit ? 'Modification en cours...' : 'Création en cours...'}
                  </div>
                ) : (
                  isEdit ? 'Modifier la promotion' : 'Créer la promotion'
                )}
              </button>
              <p className="mt-3 text-sm text-gray-500 text-center">
                * Champs obligatoires
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreatePromotion;