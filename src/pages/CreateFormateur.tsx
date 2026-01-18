/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiService } from '../services/api';
import type { FormateurFormData, Formateur } from '../types';
import Navigation from '../components/Navigation';
import { useAuthContext } from '../App';

const CreateFormateur: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  const [formateurData, setFormateurData] = useState<FormateurFormData>({
    email: '',
    password: '',
    prenom: '',
    nom: '',
    telephone: '',
    specialite: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Charger le formateur si on est en édition
  useEffect(() => {
    const loadFormateur = async () => {
      if (!id) return;

      try {
        setLoading(true);
        // ✅ Utiliser la méthode correcte
        const f: Formateur = await apiService.getFormateurById(id);

        setFormateurData({
          email: f.email,
          password: '', // Ne jamais préremplir le mot de passe
          prenom: f.prenom || '',
          nom: f.nom || '',
          telephone: f.telephone || '',
          specialite: f.specialite || '',
        });
      } catch (err: any) {
        console.error('Erreur chargement formateur:', err);
        setErrorMessage(err.message || 'Impossible de charger le formateur');
      } finally {
        setLoading(false);
      }
    };

    loadFormateur();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormateurData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    setLoading(true);
    const payload = { ...formateurData };

    // Si on est en modification, ne pas envoyer le mot de passe vide
    if (id && !payload.password) {
      delete payload.password;
    }

    if (id) {
      // Mise à jour
      await apiService.updateFormateur(id, payload);
      setSuccessMessage('Formateur mis à jour avec succès ✅');
    } else {
      // Création
      await apiService.createFormateur(payload);
      setSuccessMessage('Formateur créé avec succès ✅');
      setFormateurData({
        email: '',
        password: '',
        prenom: '',
        nom: '',
        telephone: '',
        specialite: '',
      });
    }

    setTimeout(() => setSuccessMessage(''), 3000);
    navigate('/formateurs');
  } catch (err: any) {
    console.error('Erreur création/mise à jour formateur:', err);
    if (err.message.includes('409')) {
      setErrorMessage('⚠️ Un formateur avec cet email existe déjà.');
    } else {
      setErrorMessage(err.message || 'Une erreur est survenue');
    }
    setTimeout(() => setErrorMessage(''), 5000);
  } finally {
    setLoading(false);
  }
};


  const handleLogout = () => {
    apiService.logout();
    logout();
    navigate('/login');
  };

  if (!user || user.role !== 'directeur') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation onLogout={handleLogout} user={user} />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Accès restreint</h1>
          <p className="text-gray-600">Seuls les directeurs peuvent accéder à cette page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation onLogout={handleLogout} user={user} />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          {id ? 'Modifier le formateur' : 'Créer un nouveau formateur'}
        </h1>

        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-1">Prénom</label>
              <input
                type="text"
                name="prenom"
                value={formateurData.prenom}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Nom</label>
              <input
                type="text"
                name="nom"
                value={formateurData.nom}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formateurData.email}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {!id && (
            <div>
              <label className="block text-gray-700 mb-1">Mot de passe</label>
              <input
                type="password"
                name="password"
                value={formateurData.password || ''}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-gray-700 mb-1">Téléphone</label>
            <input
              type="text"
              name="telephone"
              value={formateurData.telephone}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Spécialité</label>
            <input
              type="text"
              name="specialite"
              value={formateurData.specialite}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 mt-4 rounded-lg text-white ${loading ? 'bg-gray-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
          >
            {loading ? 'En cours...' : id ? 'Mettre à jour' : 'Créer'}
          </button>
        </form>
      </main>
    </div>
  );
};

export default CreateFormateur;
