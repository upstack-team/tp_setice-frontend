/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { useAuthContext } from '../App';
import { apiService } from '../services/api';
import type { StudentFormData } from '../types';

const CreateStudent = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  
  const [formData, setFormData] = useState<StudentFormData>({
    email: '',
    fullName: '',
    promotionId: undefined,
    birthDate: '',
    phone: '',
    address: '',
    password: '',
  });
  
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  useEffect(() => {
    loadPromotions();
    if (isEdit && id) {
      loadStudentData(id);
    }
  }, [id, isEdit]);

  const loadPromotions = async () => {
    try {
      const data = await apiService.getPromotions();
      setPromotions(data.filter(p => p.status === 'active'));
    } catch (error) {
      console.error('Erreur chargement promotions:', error);
    }
  };

  const loadStudentData = async (studentId: string) => {
    try {
      setLoading(true);
      const student = await apiService.getStudentById(studentId);
      setFormData({
        email: student.email,
        fullName: student.fullName,
        promotionId: student.promotionId,
        birthDate: student.birthDate || '',
        phone: student.phone || '',
        address: student.address || '',
        password: '',
      });
    } catch (error) {
      console.error('Erreur chargement étudiant:', error);
      setErrorMessage('Impossible de charger les données de l\'étudiant');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.email.trim()) {
      setErrorMessage('L\'email est obligatoire');
      return;
    }
    
    if (!formData.fullName.trim()) {
      setErrorMessage('Le nom complet est obligatoire');
      return;
    }

    if (!isEdit && !formData.password) {
      setErrorMessage('Le mot de passe est obligatoire pour la création');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      if (isEdit && id) {
        // Pour l'édition, ne pas envoyer le mot de passe s'il est vide
        const dataToSend = { ...formData };
        if (!dataToSend.password) {
          delete dataToSend.password;
        }
        await apiService.updateStudent(id, dataToSend);
        setSuccessMessage('✅ Étudiant mis à jour avec succès !');
      } else {
        await apiService.createStudent(formData);
        setSuccessMessage('✅ Étudiant créé avec succès !');
      }

      // Rediriger après succès
      setTimeout(() => {
        navigate('/students');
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
                {isEdit ? 'Modifier l\'étudiant' : 'Créer un nouvel étudiant'}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEdit 
                  ? 'Modifiez les informations de l\'étudiant'
                  : 'Remplissez les informations pour créer un nouvel étudiant'
                }
              </p>
            </div>
            
            <button
              onClick={() => navigate('/students')}
              className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Retour aux étudiants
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
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="etudiant@ecole.com"
                  required
                  disabled={loading || submitting}
                />
              </div>

              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom complet *
                </label>
                <input
                  type="text"
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Prénom Nom"
                  required
                  disabled={loading || submitting}
                />
              </div>
            </div>

            {!isEdit && (
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Mot de passe *
                </label>
                <input
                  type="password"
                  id="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="••••••••"
                  required={!isEdit}
                  disabled={loading || submitting}
                />
                <p className="mt-1 text-sm text-gray-500">
                  Minimum 6 caractères
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Date de naissance
                </label>
                <input
                  type="date"
                  id="birthDate"
                  value={formData.birthDate}
                  onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={loading || submitting}
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="+33 1 23 45 67 89"
                  disabled={loading || submitting}
                />
              </div>
            </div>

            <div>
              <label htmlFor="promotionId" className="block text-sm font-medium text-gray-700 mb-2">
                Promotion
              </label>
              <select
                id="promotionId"
                value={formData.promotionId || ''}
                onChange={(e) => setFormData({...formData, promotionId: e.target.value ? parseInt(e.target.value) : undefined})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                disabled={loading || submitting}
              >
                <option value="">Sélectionner une promotion...</option>
                {promotions.map((promotion) => (
                  <option key={promotion.id} value={promotion.id}>
                    {promotion.name} - {promotion.year}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                Adresse
              </label>
              <textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Adresse complète..."
                disabled={loading || submitting}
              />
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
                  isEdit ? 'Modifier l\'étudiant' : 'Créer l\'étudiant'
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

export default CreateStudent;