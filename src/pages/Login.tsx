/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';

const Login = () => {
  const [credentials, setCredentials] = useState({
    email: 'directeur@setice.com',
    password: 'admin123'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeRole, setActiveRole] = useState<'directeur' | 'formateur' | 'etudiant' | null>(null);

 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    const response = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erreur de connexion');
    }

    // CORRECT : 'token' et non 'authToken'
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    // AJOUT DES 2 LIGNES MANQUANTES :
    localStorage.setItem('userRole', data.user.role);
    localStorage.setItem('isAuthenticated', 'true');
    // FIN AJOUT
    
    // CORRECT : window.location.href
    window.location.href = '/dashboard';
    
  } catch (err: any) {
    setError(err.message || 'Email ou mot de passe incorrect');
  } finally {
    setLoading(false);
  }
};

  const handleDemoLogin = async (role: 'directeur' | 'formateur' | 'etudiant') => {
    setActiveRole(role);
    setLoading(true);
    setError('');

    // Comptes de démonstration
    const demoAccounts = {
      directeur: { email: 'directeur@setice.com', password: 'admin123' },
      formateur: { email: 'formateur@setice.com', password: 'formateur123' },
      etudiant: { email: 'etudiant@setice.com', password: 'etudiant123' }
    };

    try {
      const account = demoAccounts[role];
      console.log(`🔵 Connexion ${role}:`, account);
      
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(account),
      });

      console.log(`📡 Réponse ${role}:`, response.status, response.statusText);
      
      const data = await response.json();
      console.log(`📦 Données ${role}:`, data);

      if (!response.ok) {
        throw new Error(`Compte ${role} non disponible: ${data.message || 'Erreur de connexion'}`);
      }

      // CORRECTION: Stocke avec 'token' au lieu de 'authToken'
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // AJOUT DES 2 LIGNES MANQUANTES :
      localStorage.setItem('userRole', data.user.role);
      localStorage.setItem('isAuthenticated', 'true');
      // FIN AJOUT
      
      console.log(`✅ Connexion ${role} réussie!`);
      console.log('🔐 Token stocké:', localStorage.getItem('token'));
      
      // CORRECTION: Utilise window.location.href
      window.location.href = '/dashboard';
      
    } catch (err: any) {
      console.error(`❌ Erreur ${role}:`, err);
      setError(err.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    const colors = {
      directeur: { bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600', text: 'text-white' },
      formateur: { bg: 'bg-gradient-to-br from-purple-500 to-purple-600', text: 'text-white' },
      etudiant: { bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600', text: 'text-white' }
    };
    return colors[role as keyof typeof colors] || { bg: 'bg-gray-100', text: 'text-gray-600' };
  };

  const getRoleIcon = (role: string) => {
    const icons = {
      directeur: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
      formateur: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14v6l9-5M12 14l-9-5M12 8V2M5 12h14" />
        </svg>
      ),
      etudiant: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0A9 9 0 013 21m9-10v10" />
        </svg>
      )
    };
    return icons[role as keyof typeof icons];
  };

  const getRoleDescription = (role: string) => {
    const descriptions = {
      directeur: 'Administration complète, gestion des espaces et utilisateurs',
      formateur: 'Création et gestion des espaces pédagogiques',
      etudiant: 'Accès aux espaces et ressources éducatives'
    };
    return descriptions[role as keyof typeof descriptions];
  };

  const getRoleDisplayName = (role: string) => {
    const names = {
      directeur: 'Directeur',
      formateur: 'Formateur',
      etudiant: 'Étudiant'
    };
    return names[role as keyof typeof names] || role;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-8">
        {/* Section gauche - Présentation */}
        <div className="hidden lg:flex flex-col justify-center">
          <div className="max-w-lg">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SETICE</h1>
                <p className="text-sm text-gray-600">Plateforme pédagogique collaborative</p>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Gestion <span className="bg-gradient-to-r from-indigo-600 to-indigo-700 bg-clip-text text-transparent">
                pédagogique
              </span> moderne
            </h2>
            
            <p className="text-lg text-gray-600 mb-10">
              Une solution complète pour créer, gérer et animer des espaces 
              pédagogiques collaboratifs avec des outils adaptés à chaque rôle.
            </p>

            {/* Statistiques */}
            <div className="grid grid-cols-3 gap-4 mb-10">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-indigo-600">150+</div>
                <div className="text-sm text-gray-600">Espaces actifs</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-purple-600">2,500+</div>
                <div className="text-sm text-gray-600">Utilisateurs</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-emerald-600">98%</div>
                <div className="text-sm text-gray-600">Satisfaction</div>
              </div>
            </div>

            {/* Témoignage */}
            <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-xl p-6 border border-indigo-200">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold">MD</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Dr Maxime</h4>
                  <p className="text-sm text-gray-600">Directeur pédagogique</p>
                </div>
              </div>
              <p className="text-gray-700 italic">
                "Cette plateforme a transformé notre approche pédagogique. 
                La gestion des espaces est intuitive et les étudiants sont plus engagés."
              </p>
            </div>
          </div>
        </div>

        {/* Section droite - Connexion */}
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 py-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white/10 to-white/5 rounded-2xl mb-6 backdrop-blur-sm">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H9m3-6a3 3 0 110-6 3 3 0 010 6z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Accès à la plateforme</h2>
                <p className="text-gray-300 text-sm">Sélectionnez votre profil de connexion</p>
              </div>

              <div className="p-8">
                {/* Boutons de connexion rapide */}
                <div className="space-y-4 mb-8">
                  {(['directeur', 'formateur', 'etudiant'] as const).map((role) => {
                    const roleColor = getRoleColor(role);
                    const isActive = activeRole === role;
                    
                    return (
                      <button
                        key={role}
                        onClick={() => handleDemoLogin(role)}
                        disabled={loading}
                        className={`w-full p-4 rounded-xl border transition-all duration-200 ${
                          isActive 
                            ? 'ring-2 ring-offset-2 ring-indigo-500 transform scale-[1.02]' 
                            : 'hover:shadow-md hover:-translate-y-1'
                        } ${roleColor.bg} ${roleColor.text} ${
                          loading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isActive ? 'bg-white/20' : 'bg-white/10'}`}>
                              {getRoleIcon(role)}
                            </div>
                            <div className="text-left">
                              <div className="font-semibold">
                                {getRoleDisplayName(role)}
                              </div>
                              <div className="text-xs opacity-90">
                                {getRoleDescription(role)}
                              </div>
                            </div>
                          </div>
                          {loading && isActive && (
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Séparateur */}
                <div className="relative mb-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-4 bg-white text-sm text-gray-500">Ou connectez-vous manuellement</span>
                  </div>
                </div>

                {/* Formulaire */}
                <form className="space-y-6" onSubmit={handleLogin}>
                  {error && (
                    <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-red-700">{error}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Adresse email
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          className="w-full pl-10 pr-4 py-3 text-base border border-gray-300 rounded-lg bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="exemple@ecole.fr"
                          value={credentials.email}
                          onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                        Mot de passe
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H9m3-6a3 3 0 110-6 3 3 0 010 6z" />
                          </svg>
                        </div>
                        <input
                          id="password"
                          name="password"
                          type="password"
                          required
                          className="w-full pl-10 pr-4 py-3 text-base border border-gray-300 rounded-lg bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="••••••••"
                          value={credentials.password}
                          onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                          disabled={loading}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                      />
                      <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                        Se souvenir de moi
                      </label>
                    </div>
                    <button
                      type="button"
                      className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3.5 px-4 border border-transparent text-base font-medium rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 ${
                      loading 
                        ? 'bg-gradient-to-r from-indigo-400 to-indigo-500 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 shadow-sm hover:shadow-md'
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Connexion en cours...
                      </span>
                    ) : (
                      'Se connecter'
                    )}
                  </button>
                </form>

                {/* Info démo */}
                <div className="mt-8 text-center">
                  <div className="inline-flex items-center space-x-2 text-sm text-gray-500 bg-gray-50 px-4 py-2.5 rounded-lg">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">
                © {new Date().getFullYear()} SETICE. Tous droits réservés.
                <br />
                Version 2.0.0 • Sécurisé avec chiffrement SSL
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;