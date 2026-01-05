/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';
import type { SpaceFormData, PedagogicalSpace } from '../types';

interface SpaceFormProps {
  onSubmit: (data: SpaceFormData) => void;
  existingSpaces: PedagogicalSpace[];
  isSubmitting?: boolean;
}

const SpaceForm = ({ onSubmit, existingSpaces, isSubmitting = false }: SpaceFormProps) => {
  const [formData, setFormData] = useState<SpaceFormData>({
    name: '',
    subject: '',
    description: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [nameExists, setNameExists] = useState(false);

  // Vérifier les doublons en temps réel
  useEffect(() => {
    if (formData.name.trim()) {
      const exists = existingSpaces.some(space => 
        space.name.toLowerCase().trim() === formData.name.toLowerCase().trim()
      );
      setNameExists(exists);
      
      if (exists) {
        setErrors(prev => ({
          ...prev,
          name: 'Un espace avec ce nom existe déjà'
        }));
      } else if (errors.name === 'Un espace avec ce nom existe déjà') {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.name;
          return newErrors;
        });
      }
    } else {
      setNameExists(false);
    }
  }, [formData.name, existingSpaces]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    
    // Validation
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est obligatoire';
    } else if (formData.name.length < 3) {
      newErrors.name = 'Le nom doit contenir au moins 3 caractères';
    }
    
    if (!formData.subject.trim()) {
      newErrors.subject = 'Le sujet est obligatoire';
    } else if (formData.subject.length < 3) {
      newErrors.subject = 'Le sujet doit contenir au moins 3 caractères';
    }
    
    if (nameExists) {
      newErrors.name = 'Un espace avec ce nom existe déjà';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setErrors({});
    onSubmit(formData);
    
    // Réinitialiser le formulaire
    setFormData({
      name: '',
      subject: '',
      description: ''
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Champ Nom */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Nom de l'espace *
        </label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${
            errors.name ? 'border-red-300 bg-red-50' : 
            nameExists ? 'border-yellow-300 bg-yellow-50' : 'border-gray-300'
          }`}
          placeholder="Ex: Mathématiques Avancées"
          disabled={isSubmitting}
        />
        {nameExists && !errors.name && (
          <div className="flex items-center mt-2">
            <svg className="w-4 h-4 text-yellow-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-yellow-700">Un espace avec ce nom existe déjà</p>
          </div>
        )}
        {errors.name && (
          <div className="flex items-center mt-2">
            <svg className="w-4 h-4 text-red-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-600">{errors.name}</p>
          </div>
        )}
      </div>

      {/* Champ Sujet */}
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
          Sujet/Matière *
        </label>
        <input
          type="text"
          id="subject"
          value={formData.subject}
          onChange={(e) => setFormData({...formData, subject: e.target.value})}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
            errors.subject ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
          placeholder="Ex: Algèbre linéaire"
          disabled={isSubmitting}
        />
        {errors.subject && (
          <div className="flex items-center mt-2">
            <svg className="w-4 h-4 text-red-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-600">{errors.subject}</p>
          </div>
        )}
      </div>

      {/* Champ Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Décrivez les objectifs et contenus de cet espace..."
          disabled={isSubmitting}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || nameExists}
        className={`w-full px-6 py-3 text-white rounded-lg font-medium shadow-sm transition-all duration-300 ${
          isSubmitting 
            ? 'bg-gray-400 cursor-not-allowed' 
            : nameExists 
              ? 'bg-yellow-500 hover:bg-yellow-600 cursor-not-allowed' 
              : 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 hover:shadow-md'
        }`}
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center">
            <svg className="animate-spin h-5 w-5 mr-3 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Création en cours...
          </div>
        ) : nameExists ? (
          'Nom déjà utilisé'
        ) : (
          'Créer l\'espace'
        )}
      </button>
    </form>
  );
};

export default SpaceForm;