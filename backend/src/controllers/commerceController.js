const pool = require('../config/db');

// Lister tous les commerces (visible par les clients)
exports.listerCommerces = async (req, res) => {
  try {
    const [commerces] = await pool.query(
      `SELECT cm.*, u.telephone FROM commerces cm JOIN users u ON cm.user_id = u.id`
    );
    res.json(commerces);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Détail d'un commerce + ses produits
exports.detailCommerce = async (req, res) => {
  try {
    const { id } = req.params;
    const [commerces] = await pool.query('SELECT * FROM commerces WHERE id = ?', [id]);

    if (commerces.length === 0) {
      return res.status(404).json({ message: 'Commerce non trouvé.' });
    }

    const [produits] = await pool.query(
      'SELECT * FROM produits WHERE commerce_id = ? AND disponible = TRUE',
      [id]
    );

    res.json({ ...commerces[0], produits });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Ajouter un produit (par le commerçant connecté)
exports.ajouterProduit = async (req, res) => {
  try {
    const { nom, description, prix } = req.body;
    const userId = req.user.id;

    const [commerces] = await pool.query('SELECT id FROM commerces WHERE user_id = ?', [userId]);
    if (commerces.length === 0) {
      return res.status(404).json({ message: 'Commerce non trouvé pour cet utilisateur.' });
    }

    const commerce_id = commerces[0].id;

    const [result] = await pool.query(
      'INSERT INTO produits (commerce_id, nom, description, prix) VALUES (?, ?, ?, ?)',
      [commerce_id, nom, description || null, prix]
    );

    res.status(201).json({ message: 'Produit ajouté avec succès.', produit_id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Liste des livreurs disponibles (pour affectation par le commerçant)
exports.listerLivreursDisponibles = async (req, res) => {
  try {
    const [livreurs] = await pool.query(
      `SELECT l.id, l.type_vehicule, l.zone_couverture, l.note_moyenne,
              u.nom, u.prenom, u.telephone
       FROM livreurs l JOIN users u ON l.user_id = u.id
       WHERE l.disponible = TRUE`
    );
    res.json(livreurs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};
