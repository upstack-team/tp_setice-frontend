/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { useAuthContext } from '../App';
import { apiService } from '../services/api';
import type { Formateur } from '../types';

const CreatePromotion = () => {
  const { user } = useAuthContext();
  const navigate = useNavigate();

  // Formulaire
  const [nom, setNom] = useState('');
  const [annee, setAnnee] = useState<number>(new Date().getFullYear()); // <- année en cours par défaut
  const [description, setDescription] = useState('');
  const [formateurId, setFormateurId] = useState<string>('');

  // Formateurs
  const [formateurs, setFormateurs] = useState<Formateur[]>([]);
  const [loading, setLoading] = useState(false);

  // Charger les formateurs
  useEffect(() => {
    const loadFormateurs = async () => {
      try {
        const data = await apiService.getFormateurs();
        setFormateurs(data);
      } catch (error) {
        console.error('Erreur récupération formateurs:', error);
      }
    };
    loadFormateurs();
  }, []);

  // Vérifier rôle
  if (!user || (user.role !== 'directeur' && user.role !== 'formateur')) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation user={user} />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Accès restreint</h1>
          <p className="text-gray-600">Seuls les directeurs et formateurs peuvent créer des promotions.</p>
        </div>
      </div>
    );
  }

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || !annee) {
      alert('Veuillez remplir le nom et l’année');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        nom,
        annee,
        description: description || undefined,
        formateurId: formateurId || undefined,
      };

      const response = await apiService.createPromotion(payload);
      console.log('Promotion créée:', response);
      navigate('/promotions'); // Retour à la liste
    } catch (error: any) {
      console.error('Erreur création promotion:', error);
      alert(error?.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Créer une promotion</h1>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-1">Nom</label>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Année</label>
            <input
              type="number"
              value={annee}
              onChange={(e) => setAnnee(Number(e.target.value))}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Formateur</label>
            <select
              value={formateurId}
              onChange={(e) => setFormateurId(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">-- Aucun formateur --</option>
              {formateurs.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nom} {f.prenom}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
            >
              {loading ? 'Création...' : 'Créer la promotion'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/promotions')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            >
              Annuler
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default CreatePromotion;
