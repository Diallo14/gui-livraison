# Gui Livraison 🚚

Application de gestion de livraison connectant clients, commerçants et livreurs en Guinée.

## 🎯 Objectif
Développer une plateforme permettant :
- La gestion des clients et commerçants
- La création de commandes
- L'affectation des livreurs
- Le suivi de livraison en temps réel
- La gestion des statuts de commandes
- Un tableau de bord statistiques

## 🛠️ Stack technique
- **Frontend** : React + Tailwind CSS
- **Backend** : Node.js / Express
- **Base de données** : MariaDB / MySQL
- **Authentification** : JWT (rôles : client, commerçant, livreur)

## 📁 Structure du projet
```
gui-livraison/
├── backend/    # API Node.js/Express
├── frontend/   # Application React
└── README.md
```

## 🚀 Installation

### 1. Base de données
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
Le fichier `.env` est déjà présent et préconfiguré (port 8000).
**Si ton MySQL a un mot de passe**, ouvre `backend/.env` et remplis `DB_PASSWORD=`.

```bash
cd backend
npm install
npm run dev
```
L'API démarre sur **http://localhost:8000**

### 3. Frontend
Le fichier `.env` est déjà présent et pointe vers le bon port (8000), aucune config à faire.

```bash
cd frontend
npm install
npm start
```
L'application démarre sur **http://localhost:3000**

### ⚠️ Si le port 8000 est aussi occupé chez toi
1. Change `PORT=8000` en `PORT=XXXX` (autre numéro libre) dans `backend/.env`
2. Change `http://localhost:8000/api` en `http://localhost:XXXX/api` dans `frontend/.env`
3. Redémarre les deux serveurs (Ctrl+C puis relancer)

## 🔑 Comptes de test
Les mots de passe de seed dans schema.sql sont des hash factices — crée de vrais comptes via la page `/register` (lien "Créer un compte" sur l'écran de connexion).

## 📡 Principales routes API
| Méthode | Route | Description | Rôle requis |
|---|---|---|---|
| POST | /api/auth/register | Inscription | - |
| POST | /api/auth/login | Connexion | - |
| GET | /api/commerces | Liste des commerces | - |
| POST | /api/commandes | Créer une commande | client |
| GET | /api/commandes | Lister mes commandes | tous |
| PATCH | /api/commandes/:id/affecter-livreur | Affecter un livreur | commercant |
| PATCH | /api/commandes/:id/statut | Changer le statut | livreur/commercant |
| GET | /api/commandes/statistiques | Dashboard stats | commercant |

## 👥 Équipe
- Alpha Oumar Diallo (Chef de projet)
- Mamadou Bailo Barry
- Nema Derick Kolié
- Kevin Kandet Bomboh Bangoura
- N'gady Camara
- Kadiatou Kourouma

## 🌱 Workflow Git
1. Créer une branche depuis `main` : `git checkout -b feature/nom-tache`
2. Commit les changements : `git commit -m "description"`
3. Push la branche : `git push origin feature/nom-tache`
4. Ouvrir une Pull Request vers `main` pour validation

## 📦 Formation
Projet réalisé dans le cadre de la formation FullStack ODC-Guinée (8 avril - 25 juin 2026).
