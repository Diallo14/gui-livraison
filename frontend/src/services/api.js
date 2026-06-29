import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL
});

// Ajoute automatiquement le token JWT à chaque requête si présent
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- AUTH ---
export const login = (email, mot_de_passe) =>
  api.post('/auth/login', { email, mot_de_passe });

export const register = (data) =>
  api.post('/auth/register', data);

export const getProfile = () =>
  api.get('/auth/profile');

// --- COMMERCES ---
export const getCommerces = () =>
  api.get('/commerces');

export const getCommerceDetail = (id) =>
  api.get(`/commerces/${id}`);

export const getLivreursDisponibles = () =>
  api.get('/commerces/livreurs-disponibles');

export const ajouterProduit = (data) =>
  api.post('/commerces/produits', data);

// --- COMMANDES ---
export const creerCommande = (data) =>
  api.post('/commandes', data);

export const getCommandes = () =>
  api.get('/commandes');

export const getCommandeDetail = (id) =>
  api.get(`/commandes/${id}`);

export const affecterLivreur = (id, livreur_id) =>
  api.patch(`/commandes/${id}/affecter-livreur`, { livreur_id });

export const mettreAJourStatut = (id, statut, commentaire) =>
  api.patch(`/commandes/${id}/statut`, { statut, commentaire });

export const getStatistiques = () =>
  api.get('/commandes/statistiques');

export default api;
