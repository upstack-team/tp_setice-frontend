/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { useAuthContext } from '../App';
import { apiService } from '../services/api';
import type { PedagogicalSpace } from '../types';

const SpaceDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();
  
  const [space, setSpace] = useState<PedagogicalSpace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    console.log('SpaceDetails - ID reçu:', id);
    
    if (!id || id === 'null' || id === 'undefined') {
      console.error('ID manquant ou invalide');
      setError('ID de l\'espace invalide');
      setLoading(false);
      return;
    }
    
    loadSpaceDetails();
  }, [id]);

  const loadSpaceDetails = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!id || id === 'null' || id === 'undefined') {
        setError('ID de l\'espace manquant');
        setLoading(false);
        return;
      }

      console.log('Chargement des détails pour ID:', id);
      
      // Essayer de charger l'espace
      const spaceData = await apiService.getSpaceById(id);
      
      if (spaceData) {
        setSpace(spaceData);
      } else {
        setError('Aucune donnée reçue pour cet espace');
      }
      
    } catch (err: any) {
      console.error('Erreur chargement espace:', err);
      setError(err.message || 'Erreur lors du chargement des détails');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSpace = () => {
    if (space && space.id) {
      navigate(`/edit-space/${space.id}`);
    }
  };

  const handleDeleteSpace = async () => {
    if (!space || !id || id === 'null' || id === 'undefined') return;
    
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'espace "${space.name}" ? Cette action est irréversible.`)) {
      try {
        await apiService.deleteSpace(id);
        alert('Espace supprimé avec succès !');
        navigate('/spaces');
      } catch (err: any) {
        setError(err.message || 'Erreur lors de la suppression');
      }
    }
  };

  const handleBackToSpaces = () => {
    navigate('/spaces');
  };

  const handleAddStudent = () => {
    alert('Fonctionnalité d\'ajout d\'étudiant - À implémenter avec le backend');
  };

  const handleAddFormateur = () => {
    alert('Fonctionnalité d\'ajout de formateur - À implémenter avec le backend');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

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
    };
    return colors[subject] || { bg: 'bg-gray-100', text: 'text-gray-800' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation onLogout={handleLogout} user={user} />
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-gray-600">Chargement des détails de l'espace...</p>
          <p className="text-sm text-gray-500 mt-2">ID: {id}</p>
        </div>
      </div>
    );
  }

  if (!space || !id || id === 'null' || id === 'undefined') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation onLogout={handleLogout} user={user} />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Espace non trouvé</h1>
            <p className="text-gray-600 mb-6">L'espace avec l'ID "{id}" n'existe pas ou l'ID est invalide.</p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 max-w-md mx-auto">
              <p className="text-yellow-800 text-sm">
                <strong>Raison possible :</strong> L'espace n'a pas été créé ou a été supprimé.
              </p>
            </div>
            
            <div className="space-x-4">
              <button
                onClick={handleBackToSpaces}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Voir tous les espaces
              </button>
              <button
                onClick={() => navigate('/create-space')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Créer un nouvel espace
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subjectColor = getSubjectColor(space.subject);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation onLogout={handleLogout} user={user} />
      
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 m-4">
          <div className="flex">
            <div className="flex-1">
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button
              onClick={() => setError('')}
              className="ml-auto text-red-500 hover:text-red-700 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{space.name}</h1>
              <p className="mt-2 text-gray-600">{space.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className={`px-3 py-1 ${subjectColor.bg} ${subjectColor.text} rounded-full text-sm font-medium`}>
                  {space.subject}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  space.status === 'active' 
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {space.status === 'active' ? 'Actif' : 'Archivé'}
                </span>
                <span className="text-sm text-gray-500">
                  ID: {space.id}
                </span>
                <span className="text-sm text-gray-500">
                  {space.members} membres
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleEditSpace}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Modifier
              </button>
              <button
                onClick={handleDeleteSpace}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Supprimer
              </button>
              <button
                onClick={handleBackToSpaces}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Retour
              </button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Détails de l'espace</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Professeur principal</label>
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-indigo-700 font-semibold">
                        {space.professor ? space.professor.split(' ').map((n: string) => n[0]).join('') : '?'}
                      </span>
                    </div>
                    <p className="text-lg text-gray-900 font-medium">{space.professor || 'Non assigné'}</p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de membres</label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">{space.members}</p>
                    <p className="text-sm text-gray-500">étudiants inscrits</p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date de création</label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-900 font-medium">{space.createdAt}</p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dernière activité</label>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-900 font-medium">
                      {space.lastActivity 
                        ? new Date(space.lastActivity).toLocaleString('fr-FR')
                        : 'Aucune activité'}
                    </p>
                  </div>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description complète</label>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-700 whitespace-pre-line">
                      {space.description || 'Aucune description fournie'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Gestion des membres</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Étudiants</h3>
                    <button
                      onClick={handleAddStudent}
                      className="px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Ajouter étudiant
                    </button>
                  </div>
                  
                  <div className="p-6 bg-gray-50 rounded-lg text-center">
                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                    </svg>
                    <p className="text-gray-700 font-medium mb-2">{space.members} étudiant(s)</p>
                    <p className="text-gray-500 text-sm">
                      Fonctionnalité à implémenter avec le backend
                    </p>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Formateurs</h3>
                    <button
                      onClick={handleAddFormateur}
                      className="px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Ajouter formateur
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {space.professor && space.professor !== 'À définir' && (
                      <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mr-4">
                            <span className="text-indigo-700 font-bold text-lg">
                              {space.professor.split(' ').map((n: string) => n[0]).join('')}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{space.professor}</p>
                            <p className="text-sm text-gray-500">Professeur principal</p>
                          </div>
                          <span className="px-2 py-1 bg-indigo-200 text-indigo-800 text-xs rounded-full font-medium">
                            Responsable
                          </span>
                        </div>
                      </div>
                    )}
                    
                    <div className="p-6 bg-gray-50 rounded-lg text-center">
                      <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="text-gray-500 text-sm mb-2">
                        Ajoutez d'autres formateurs
                      </p>
                      <p className="text-gray-400 text-xs">
                        Connectez-vous au backend pour gérer les formateurs
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <h3 className="font-bold text-gray-900 mb-4">Actions rapides</h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => navigate(`/space/${id}/discussions`)}
                  className="w-full px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 text-left flex items-center transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                  </svg>
                  Accéder aux discussions
                </button>
                
                <button
                  onClick={() => navigate(`/space/${id}/resources`)}
                  className="w-full px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 text-left flex items-center transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Gérer les ressources
                </button>
                
                <button
                  onClick={handleBackToSpaces}
                  className="w-full px-4 py-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 text-left flex items-center transition-colors"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Voir tous les espaces
                </button>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-4">Informations techniques</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">ID de l'espace</label>
                  <p className="font-mono text-sm bg-gray-50 p-2 rounded">{space.id}</p>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Statut</label>
                  <p className="text-sm text-gray-900 capitalize">{space.status}</p>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Matière</label>
                  <p className="text-sm text-gray-900">{space.subject}</p>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Créé le</label>
                  <p className="text-sm text-gray-900">{space.createdAt}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SpaceDetails;