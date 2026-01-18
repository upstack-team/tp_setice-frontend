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


export interface Formateur {
  id: number;
  userId?: number;
  email: string;
  prenom: string;      // ou fullName si tu préfères
  nom: string;         // ou supprimer si tu utilises fullName
  experience?: string;
  specialite?: string;
  telephone?: string;
  isActive: boolean;
  spaces?: number[];
  createdAt: string;
  updatedAt: string;
}


export interface Promotion {
  id: number;
  name: string;
  year: string;
  description?: string;
  startDate: string;
  endDate: string;
  formateurId?: number;
  formateurName?: string;
  studentsCount: number;
  status: 'active' | 'graduated' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  matricule: string;
  promotion: any;
  nom: string;
  prenom: string;
  telephone: string;
  dateNaissance: string;
  id: number;
  userId: number;
  email: string;
  fullName: string;
  promotionId?: number;
  promotionName?: string;
  birthDate?: string;
  phone?: string;
  address?: string;
  isActive: boolean;
  enrollmentDate: string;
  spaces?: number[];
  createdAt: string;
  updatedAt: string;
}

export interface FormateurFormData {
  password: string | number | readonly string[] | undefined;
  email: string;
  fullName: string;
  specialty?: string;
  experience?: string;
  phone?: string;
}

export interface PromotionFormData {
  name: string;
  year: string;
  description?: string;
  startDate: string;
  endDate: string;
  formateurId?: number;
}

export interface StudentFormData {
  password: string | number | readonly string[] | undefined;
  email: string;
  fullName: string;
  promotionId?: number;
  birthDate?: string;
  phone?: string;
  address?: string;
}