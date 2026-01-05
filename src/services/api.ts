/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
const API_URL = 'http://localhost:3000';

export interface SpaceFormData {
  name: string;
  subject: string;
  description?: string;
}

export interface PedagogicalSpace {
  id: number;
  name: string;
  subject: string;
  description: string;
  createdAt: string;
  members: number;
  status: 'active' | 'archived';
  lastActivity: string;
  professor: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

class ApiService {
  private getToken(): string | null {
    return localStorage.getItem('token') || localStorage.getItem('authToken');
  }

  private getAuthHeaders() {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  private async handleResponse(response: Response) {
    console.log('Handle response status:', response.status);
    
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Session expirée');
    }

    if (!response.ok) {
      try {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erreur ${response.status}`);
      } catch (jsonError) {
        if (response.status === 404) {
          throw new Error('Ressource non trouvée');
        }
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }
    }

    return response.json();
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const headers = this.getAuthHeaders();
    
    console.log(`API ${options.method || 'GET'} ${API_URL}${endpoint}`);

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    console.log(`Response status: ${response.status}`);

    return this.handleResponse(response);
  }

  async getSpaces(): Promise<PedagogicalSpace[]> {
    try {
      console.log('Fetching spaces from backend...');
      const data = await this.request('/pedagogical-spaces');
      return data.map((space: any) => this.transformSpace(space));
    } catch (error) {
      console.error('Error fetching spaces from backend:', error);
      
      // Fallback: charger depuis localStorage
      const savedSpaces = localStorage.getItem('spaces');
      if (savedSpaces) {
        try {
          console.log('Loading spaces from localStorage');
          return JSON.parse(savedSpaces);
        } catch (parseError) {
          console.error('Error parsing local spaces:', parseError);
        }
      }
      
      throw error;
    }
  }

  async getSpaceById(id: string): Promise<PedagogicalSpace> {
  try {
    console.log('Tentative de récupération espace ID:', id);
    
    // Vérifier si l'ID est valide
    if (!id || id === 'null' || id === 'undefined') {
      throw new Error('ID invalide');
    }
    
    // Essayer le backend
    const data = await this.request(`/pedagogical-spaces/${id}`);
    return this.transformSpace(data);
    
  } catch (error) {
    console.error('Backend non disponible, recherche locale...', error);
    
    // Fallback: chercher dans localStorage
    const savedSpaces = localStorage.getItem('spaces');
    if (savedSpaces) {
      try {
        const spaces: PedagogicalSpace[] = JSON.parse(savedSpaces);
        console.log('Espaces dans localStorage:', spaces);
        
        // Vérifier d'abord si l'ID est un nombre valide
        const numericId = parseInt(id, 10);
        const isNumericId = !isNaN(numericId);
        
        let foundSpace: PedagogicalSpace | undefined;
        
        if (isNumericId) {
          // Chercher avec ID numérique
          foundSpace = spaces.find((s: PedagogicalSpace) => s.id === numericId);
        }
        
        // Si pas trouvé avec ID numérique, chercher avec string
        if (!foundSpace) {
          foundSpace = spaces.find((s: PedagogicalSpace) => s.id.toString() === id);
        }
        
        if (foundSpace) {
          console.log('Espace trouvé dans localStorage:', foundSpace);
          return foundSpace;
        } else {
          console.log('Aucun espace trouvé avec ID:', id);
          throw new Error(`Espace avec l'ID "${id}" non trouvé`);
        }
      } catch (parseError) {
        console.error('Erreur parsing localStorage:', parseError);
        throw new Error('Erreur de lecture des données locales');
      }
    }
    
    throw new Error('Espace non trouvé et aucune donnée locale disponible');
  }
}

  async createSpace(spaceData: SpaceFormData): Promise<{ space: any; message: string }> {
    try {
      console.log('Creating space with data:', spaceData);
      
      // Validation frontend
      if (!spaceData.subject || spaceData.subject.length < 3) {
        throw new Error('Le sujet doit contenir au moins 3 caractères');
      }

      const response = await this.request('/pedagogical-spaces', {
        method: 'POST',
        body: JSON.stringify(spaceData),
      });

      console.log('Space created successfully:', response);
      
      // Mettre à jour localStorage avec le nouvel espace
      const newSpace: PedagogicalSpace = {
        id: response.space.id,
        name: response.space.name,
        subject: response.space.subject || 'Non spécifié',
        description: response.space.description || '',
        createdAt: response.space.createdAt 
          ? new Date(response.space.createdAt).toLocaleDateString('fr-FR')
          : new Date().toLocaleDateString('fr-FR'),
        members: response.space.memberCount || 0,
        status: 'active',
        lastActivity: response.space.updatedAt || new Date().toISOString(),
        professor: response.space.createdBy?.fullName || 'À définir',
      };
      
      // Ajouter à localStorage
      const savedSpaces = localStorage.getItem('spaces');
      const spaces = savedSpaces ? JSON.parse(savedSpaces) : [];
      spaces.unshift(newSpace); // Ajouter au début
      localStorage.setItem('spaces', JSON.stringify(spaces));
      
      return response;
    } catch (error) {
      console.error('Error creating space:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('existe déjà')) {
          throw new Error(`Un espace avec le nom "${spaceData.name}" existe déjà.`);
        }
        if (error.message.includes('sujet')) {
          throw new Error('Le sujet est obligatoire et doit contenir au moins 3 caractères.');
        }
      }
      
      throw error;
    }
  }

  async deleteSpace(spaceId: string): Promise<void> {
    try {
      console.log('Deleting space with ID:', spaceId);
      await this.request(`/pedagogical-spaces/${spaceId}`, {
        method: 'DELETE',
      });
      
      // Supprimer aussi de localStorage
      const savedSpaces = localStorage.getItem('spaces');
      if (savedSpaces) {
        const spaces: PedagogicalSpace[] = JSON.parse(savedSpaces);
        const updatedSpaces = spaces.filter((s: PedagogicalSpace) => 
          s.id.toString() !== spaceId && s.id !== parseInt(spaceId)
        );
        localStorage.setItem('spaces', JSON.stringify(updatedSpaces));
      }
      
    } catch (error) {
      console.error('Error deleting space from backend:', error);
      
      // Fallback: supprimer seulement de localStorage
      const savedSpaces = localStorage.getItem('spaces');
      if (savedSpaces) {
        const spaces: PedagogicalSpace[] = JSON.parse(savedSpaces);
        const updatedSpaces = spaces.filter((s: PedagogicalSpace) => 
          s.id.toString() !== spaceId && s.id !== parseInt(spaceId)
        );
        localStorage.setItem('spaces', JSON.stringify(updatedSpaces));
        console.log('Space deleted from localStorage');
      }
      
      throw new Error('Espace supprimé localement (backend non disponible)');
    }
  }

  async getSpaceStudents(spaceId: string): Promise<any[]> {
    try {
      console.log('Fetching students for space:', spaceId);
      return await this.request(`/spaces/${spaceId}/students`);
    } catch (error) {
      console.error('Error fetching students:', error);
      return [];
    }
  }

  async getSpaceFormateurs(spaceId: string): Promise<any[]> {
    try {
      console.log('Fetching formateurs for space:', spaceId);
      return await this.request(`/spaces/${spaceId}/formateurs`);
    } catch (error) {
      console.error('Error fetching formateurs:', error);
      return [];
    }
  }

  async addStudentToSpace(spaceId: string, studentEmail: string): Promise<any> {
    console.log('Adding student to space:', { spaceId, studentEmail });
    return Promise.resolve({ success: true });
  }

  async addFormateurToSpace(spaceId: string, formateurEmail: string): Promise<any> {
    console.log('Adding formateur to space:', { spaceId, formateurEmail });
    return Promise.resolve({ success: true });
  }

  async removeStudentFromSpace(spaceId: string, studentId: string): Promise<any> {
    console.log('Removing student from space:', { spaceId, studentId });
    return Promise.resolve({ success: true });
  }

  async removeFormateurFromSpace(spaceId: string, formateurId: string): Promise<any> {
    console.log('Removing formateur from space:', { spaceId, formateurId });
    return Promise.resolve({ success: true });
  }

  async checkSpaceNameExists(name: string): Promise<boolean> {
    try {
      const spaces = await this.getSpaces();
      return spaces.some(space => 
        space.name.toLowerCase() === name.toLowerCase()
      );
    } catch (error) {
      console.error('Error checking space name:', error);
      return false;
    }
  }

  private transformSpace(apiSpace: any): PedagogicalSpace {
    return {
      id: apiSpace.id,
      name: apiSpace.name,
      subject: apiSpace.subject || 'Non spécifié',
      description: apiSpace.description || '',
      createdAt: apiSpace.createdAt 
        ? new Date(apiSpace.createdAt).toLocaleDateString('fr-FR')
        : new Date().toLocaleDateString('fr-FR'),
      members: apiSpace.memberCount || apiSpace.members || 0,
      status: apiSpace.status || 'active',
      lastActivity: apiSpace.updatedAt || new Date().toISOString(),
      professor: apiSpace.createdBy?.fullName || apiSpace.professor || 'À définir',
    };
  }
}

export const apiService = new ApiService();