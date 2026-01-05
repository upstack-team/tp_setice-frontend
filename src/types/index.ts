// src/types/index.ts

export interface PedagogicalSpace {
  id: number;
  name: string;
  subject: string;
  description: string;
  members: number;
  createdAt: string;
  status: 'active' | 'archived';
  lastActivity: string;
  professor: string;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'directeur' | 'formateur' | 'etudiant';
}

export interface SpaceFormData {
  name: string;
  subject: string;
  description?: string;
}

export interface AlertMessage {
  type: 'success' | 'error' | 'warning' | 'info';
  text: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface ValidationErrors {
  [key: string]: string;
}