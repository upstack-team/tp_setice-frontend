/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import FormateurForm from '../components/FormateurForm';
import { useAuthContext } from '../App';
import { apiService } from '../services/api';
import type { Formateur, FormateurFormData } from '../types';

const Formateurs = () => {
  const [formateurs, setFormateurs] = useState<Formateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  const loadFormateurs = async () => {
    try {
      setLoading(true);
      const data = await apiService.getFormateurs();
      setFormateurs(data);
    } catch (error) {
      console.error('Erreur chargement formateurs:', error);
      setErrorMessage('Impossible de charger les formateurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFormateurs();
  }, []);

  const handleCreateFormateur = async (formData: FormateurFormData) => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await apiService.createFormateur(formData);
      setSuccessMessage('✅ Formateur créé avec succès !');
      setShowForm(false);
      
      // Recharger la liste
      await loadFormateurs();
      
      // Effacer le message après 3 secondes
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error: any) {
      setErrorMessage(error.message || 'Erreur lors de la création');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteFormateur = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce formateur ?')) {
      return;
    }

    try {
      await apiService.deleteFormateur(id.toString());
      setFormateurs(prev => prev.filter(f => f.id !== id));
      setSuccessMessage('✅ Formateur supprimé avec succès');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error: any) {
      setErrorMessage(error.message || 'Erreur lors de la suppression');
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
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestion des formateurs</h1>
              <p className="mt-2 text-gray-600">
                Gérez les formateurs de votre établissement
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowForm(!showForm)}
                className="px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                {showForm ? 'Annuler' : '+ Nouveau formateur'}
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Dashboard
              </button>
            </div>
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

        {/* Formulaire de création */}
        {showForm && (
          <div className="mb-8 bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Nouveau formateur</h2>
            <FormateurForm
              onSubmit={handleCreateFormateur}
              existingFormateurs={formateurs}
              isSubmitting={isSubmitting}
            />
          </div>
        )}

        {/* Liste des formateurs */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {formateurs.length} formateur{formateurs.length !== 1 ? 's' : ''}
            </h2>
          </div>
          
          <div className="p-6">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Chargement...</p>
              </div>
            ) : formateurs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Aucun formateur enregistré</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-4 px-4 py-2 text-indigo-600 hover:text-indigo-800"
                >
                  Créer le premier formateur
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {formateurs.map((formateur) => (
                  <div
                    key={formateur.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{formateur.fullName}</h3>
                        <p className="text-sm text-gray-600 mt-1">{formateur.email}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        formateur.isActive 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {formateur.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                    
                    {formateur.specialty && (
                      <p className="text-sm text-gray-700 mb-2">
                        <span className="font-medium">Spécialité:</span> {formateur.specialty}
                      </p>
                    )}
                    
                    {formateur.phone && (
                      <p className="text-sm text-gray-700 mb-4">
                        <span className="font-medium">Téléphone:</span> {formateur.phone}
                      </p>
                    )}
                    
                    <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                      <span className="text-sm text-gray-500">
                        Ajouté le {formateur.createdAt}
                      </span>
                      <button
                        onClick={() => handleDeleteFormateur(formateur.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Formateurs;