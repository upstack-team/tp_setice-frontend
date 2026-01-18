/* eslint-disable @typescript-eslint/no-explicit-any */
// src/pages/CreateStudent.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { useAuthContext } from '../App';
import { apiService } from '../services/api';
import type { Promotion } from '../types';

// Type du formulaire pour ton backend
type StudentFormData = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  dateNaissance: string;
  promotionId?: string;
  matricule: string;
  password?: string;
};

const CreateStudent = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [formData, setFormData] = useState<StudentFormData>({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    dateNaissance: '',
    promotionId: '',
    matricule: '',
    password: '',
  });

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { user } = useAuthContext();

  // Génération simple du matricule
  const generateMatricule = () => {
    const random = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    return `E${year}${random}`;
  };

  useEffect(() => {
    loadPromotions();
    if (!isEdit) {
      setFormData(prev => ({ ...prev, matricule: generateMatricule() }));
    }
    if (isEdit && id) {
      loadStudentData(id);
    }
  }, [id, isEdit]);

  const loadPromotions = async () => {
    try {
      const data = await apiService.getPromotions();
      setPromotions(data.filter(p => p.status === 'active'));
    } catch (error: any) {
      console.error('Erreur chargement promotions:', error);
      setErrorMessage('Erreur lors du chargement des promotions');
    }
  };

  const loadStudentData = async (studentId: string) => {
    try {
      setLoading(true);
      const student = await apiService.getStudentById(studentId);

      setFormData({
        nom: student.nom || '',
        prenom: student.prenom || '',
        email: student.email || '',
        telephone: student.telephone || '',
        dateNaissance: student.dateNaissance || '',
        promotionId: student.promotion ? student.promotion.id : '',
        matricule: student.matricule || generateMatricule(),
        password: '',
      });
    } catch (error: any) {
      console.error('Erreur chargement étudiant:', error);
      setErrorMessage(error.message || 'Impossible de charger les données de l\'étudiant');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!formData.nom.trim() || !formData.prenom.trim()) {
      setErrorMessage('Le nom et prénom sont obligatoires');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMessage('L\'email est obligatoire');
      return;
    }
    if (!isEdit && !formData.password) {
      setErrorMessage('Le mot de passe est obligatoire pour la création');
      return;
    }

    setSubmitting(true);

    try {
      if (isEdit && id) {
        const dataToSend = { ...formData };
        if (!dataToSend.password) delete dataToSend.password;
        await apiService.updateStudent(id, dataToSend);
        setSuccessMessage('✅ Étudiant mis à jour avec succès !');
      } else {
        await apiService.createStudent(formData);
        setSuccessMessage('✅ Étudiant créé avec succès !');
        setFormData(prev => ({ ...prev, matricule: generateMatricule(), password: '' }));
      }

      setTimeout(() => navigate('/students'), 2000);
    } catch (error: any) {
      setErrorMessage(error.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || (user.role !== 'directeur' && user.role !== 'formateur')) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation user={user} />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Accès restreint</h1>
          <p className="text-gray-600">Seuls les directeurs et formateurs peuvent accéder à cette page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">{isEdit ? 'Modifier un étudiant' : 'Créer un nouvel étudiant'}</h1>

        {successMessage && <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700">{successMessage}</div>}
        {errorMessage && <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{errorMessage}</div>}

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input
                type="text"
                value={formData.nom}
                onChange={e => setFormData({...formData, nom: e.target.value})}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                disabled={submitting || loading}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
              <input
                type="text"
                value={formData.prenom}
                onChange={e => setFormData({...formData, prenom: e.target.value})}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                disabled={submitting || loading}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              disabled={submitting || loading}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
              <input
                type="tel"
                value={formData.telephone}
                onChange={e => setFormData({...formData, telephone: e.target.value})}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                disabled={submitting || loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
              <input
                type="date"
                value={formData.dateNaissance}
                onChange={e => setFormData({...formData, dateNaissance: e.target.value})}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                disabled={submitting || loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Promotion</label>
            <select
              id="promotionId"
              value={formData.promotionId}
              onChange={(e) => setFormData({...formData, promotionId: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              disabled={submitting || loading}
            >
              <option value="">Sélectionner une promotion...</option>
              {promotions.map((p) => (
                <option key={p.id} value={p.id}>{p.nom} - {p.annee}</option>
              ))}
            </select>
          </div>

          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mot de passe *</label>
              <input
                type="password"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                required
                disabled={submitting || loading}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Matricule</label>
            <input
              type="text"
              value={formData.matricule}
              readOnly
              className="w-full px-4 py-3 border rounded-lg bg-gray-100"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-6 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
            disabled={submitting || loading}
          >
            {submitting ? (isEdit ? 'Modification en cours...' : 'Création en cours...') : (isEdit ? 'Modifier l’étudiant' : 'Créer l’étudiant')}
          </button>
        </form>
      </main>
    </div>
  );
};

export default CreateStudent;
