const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

// Inscription d'un nouvel utilisateur
exports.register = async (req, res) => {
  try {
    const { nom, prenom, email, telephone, mot_de_passe, role, adresse, ville } = req.body;

    if (!nom || !prenom || !email || !telephone || !mot_de_passe || !role) {
      return res.status(400).json({ message: 'Tous les champs obligatoires doivent être remplis.' });
    }

    // Vérifier si l'email existe déjà
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

    // Créer l'utilisateur
    const [result] = await pool.query(
      `INSERT INTO users (nom, prenom, email, telephone, mot_de_passe, role, adresse, ville)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nom, prenom, email, telephone, hashedPassword, role, adresse || null, ville || 'Conakry']
    );

    const userId = result.insertId;

    // Si commerçant, créer l'entrée dans la table commerces
    if (role === 'commercant' && req.body.nom_commerce) {
      await pool.query(
        `INSERT INTO commerces (user_id, nom_commerce, categorie, adresse_commerce, ville)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, req.body.nom_commerce, req.body.categorie || null, adresse || '', ville || 'Conakry']
      );
    }

    // Si livreur, créer l'entrée dans la table livreurs
    if (role === 'livreur') {
      await pool.query(
        `INSERT INTO livreurs (user_id, type_vehicule, zone_couverture)
         VALUES (?, ?, ?)`,
        [userId, req.body.type_vehicule || 'moto', req.body.zone_couverture || ville]
      );
    }

    res.status(201).json({ message: 'Inscription réussie.', userId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur lors de l\'inscription.', error: error.message });
  }
};

// Connexion
exports.login = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;

    if (!email || !mot_de_passe) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const user = users[0];

    if (!user.actif) {
      return res.status(403).json({ message: 'Ce compte a été désactivé.' });
    }

    const isPasswordValid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Connexion réussie.',
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur lors de la connexion.', error: error.message });
  }
};

// Profil de l'utilisateur connecté
exports.getProfile = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, nom, prenom, email, telephone, role, adresse, ville, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};
