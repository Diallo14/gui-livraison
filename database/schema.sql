-- ============================================
-- Gui Livraison - Schéma de base de données
-- ============================================

CREATE DATABASE IF NOT EXISTS gui_livraison CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gui_livraison;

-- ============================================
-- Table : users (utilisateurs - tous rôles confondus)
-- ============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telephone VARCHAR(20) NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    role ENUM('client', 'commercant', 'livreur', 'admin') NOT NULL DEFAULT 'client',
    adresse VARCHAR(255),
    ville VARCHAR(100) DEFAULT 'Conakry',
    actif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- Table : commerces (infos spécifiques aux commerçants)
-- ============================================
CREATE TABLE commerces (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    nom_commerce VARCHAR(150) NOT NULL,
    description TEXT,
    categorie VARCHAR(100),
    adresse_commerce VARCHAR(255) NOT NULL,
    ville VARCHAR(100) DEFAULT 'Conakry',
    horaires_ouverture VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Table : livreurs (infos spécifiques aux livreurs)
-- ============================================
CREATE TABLE livreurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type_vehicule ENUM('moto', 'velo', 'voiture', 'a_pied') DEFAULT 'moto',
    disponible BOOLEAN DEFAULT TRUE,
    zone_couverture VARCHAR(150),
    note_moyenne DECIMAL(3,2) DEFAULT 5.00,
    nombre_livraisons INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Table : produits (optionnel - articles d'un commerce)
-- ============================================
CREATE TABLE produits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    commerce_id INT NOT NULL,
    nom VARCHAR(150) NOT NULL,
    description TEXT,
    prix DECIMAL(10,2) NOT NULL,
    disponible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (commerce_id) REFERENCES commerces(id) ON DELETE CASCADE
);

-- ============================================
-- Table : commandes
-- ============================================
CREATE TABLE commandes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    commerce_id INT NOT NULL,
    livreur_id INT NULL,
    adresse_livraison VARCHAR(255) NOT NULL,
    montant_total DECIMAL(10,2) NOT NULL,
    frais_livraison DECIMAL(10,2) DEFAULT 10000,
    statut ENUM(
        'en_attente',
        'confirmee',
        'affectee',
        'en_cours',
        'livree',
        'annulee'
    ) DEFAULT 'en_attente',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (commerce_id) REFERENCES commerces(id) ON DELETE CASCADE,
    FOREIGN KEY (livreur_id) REFERENCES livreurs(id) ON DELETE SET NULL
);

-- ============================================
-- Table : commande_produits (détail des articles commandés)
-- ============================================
CREATE TABLE commande_produits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    commande_id INT NOT NULL,
    produit_id INT NOT NULL,
    quantite INT NOT NULL DEFAULT 1,
    prix_unitaire DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE CASCADE,
    FOREIGN KEY (produit_id) REFERENCES produits(id)
);

-- ============================================
-- Table : historique_statuts (suivi en temps réel)
-- ============================================
CREATE TABLE historique_statuts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    commande_id INT NOT NULL,
    statut VARCHAR(50) NOT NULL,
    commentaire VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE CASCADE
);

-- ============================================
-- Index pour les performances
-- ============================================
CREATE INDEX idx_commandes_statut ON commandes(statut);
CREATE INDEX idx_commandes_client ON commandes(client_id);
CREATE INDEX idx_commandes_livreur ON commandes(livreur_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_livreurs_disponible ON livreurs(disponible);

-- ============================================
-- Données de test (seed) - contexte guinéen
-- ============================================
INSERT INTO users (nom, prenom, email, telephone, mot_de_passe, role, adresse, ville) VALUES
('Diallo', 'Alpha Oumar', 'admin@guilivraison.gn', '224627365399', '$2b$10$hashedpassword', 'admin', 'Kaloum', 'Conakry'),
('Camara', 'Fatoumata', 'client1@test.gn', '224620000001', '$2b$10$hashedpassword', 'client', 'Dixinn', 'Conakry'),
('Bah', 'Mohamed', 'commercant1@test.gn', '224620000002', '$2b$10$hashedpassword', 'commercant', 'Madina', 'Conakry'),
('Sylla', 'Ibrahim', 'livreur1@test.gn', '224620000003', '$2b$10$hashedpassword', 'livreur', 'Matam', 'Conakry');

INSERT INTO commerces (user_id, nom_commerce, description, categorie, adresse_commerce, ville, horaires_ouverture) VALUES
(3, 'Restaurant Le Baobab', 'Cuisine guinéenne traditionnelle', 'Restaurant', 'Marché Madina', 'Conakry', '08h00 - 22h00');

INSERT INTO livreurs (user_id, type_vehicule, disponible, zone_couverture) VALUES
(4, 'moto', TRUE, 'Kaloum, Dixinn, Matam');
