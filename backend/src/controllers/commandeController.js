const pool = require('../config/db');

// Créer une commande (par un client)
exports.creerCommande = async (req, res) => {
  try {
    const { commerce_id, adresse_livraison, produits, notes } = req.body;
    const client_id = req.user.id;

    if (!commerce_id || !adresse_livraison || !produits || produits.length === 0) {
      return res.status(400).json({ message: 'Commerce, adresse de livraison et produits sont requis.' });
    }

    // Calcul du montant total
    let montant_total = 0;
    for (const p of produits) {
      montant_total += p.prix_unitaire * p.quantite;
    }
    const frais_livraison = 10000; // GNF, valeur par défaut

    const [result] = await pool.query(
      `INSERT INTO commandes (client_id, commerce_id, adresse_livraison, montant_total, frais_livraison, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [client_id, commerce_id, adresse_livraison, montant_total, frais_livraison, notes || null]
    );

    const commande_id = result.insertId;

    // Insertion des produits commandés
    for (const p of produits) {
      await pool.query(
        `INSERT INTO commande_produits (commande_id, produit_id, quantite, prix_unitaire)
         VALUES (?, ?, ?, ?)`,
        [commande_id, p.produit_id, p.quantite, p.prix_unitaire]
      );
    }

    // Historique du statut initial
    await pool.query(
      `INSERT INTO historique_statuts (commande_id, statut, commentaire) VALUES (?, ?, ?)`,
      [commande_id, 'en_attente', 'Commande créée par le client']
    );

    res.status(201).json({ message: 'Commande créée avec succès.', commande_id, montant_total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Lister les commandes (filtrées selon le rôle de l'utilisateur connecté)
exports.listerCommandes = async (req, res) => {
  try {
    const { id, role } = req.user;
    let query = `
      SELECT c.*, u.nom AS client_nom, u.prenom AS client_prenom,
             cm.nom_commerce, l.id AS livreur_table_id
      FROM commandes c
      JOIN users u ON c.client_id = u.id
      JOIN commerces cm ON c.commerce_id = cm.id
      LEFT JOIN livreurs l ON c.livreur_id = l.id
    `;
    const params = [];

    if (role === 'client') {
      query += ' WHERE c.client_id = ?';
      params.push(id);
    } else if (role === 'commercant') {
      query += ' WHERE cm.user_id = ?';
      params.push(id);
    } else if (role === 'livreur') {
      query += ' WHERE l.user_id = ?';
      params.push(id);
    }
    // admin voit tout, pas de filtre

    query += ' ORDER BY c.created_at DESC';

    const [commandes] = await pool.query(query, params);
    res.json(commandes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Détail d'une commande
exports.detailCommande = async (req, res) => {
  try {
    const { id } = req.params;

    const [commandes] = await pool.query(
      `SELECT c.*, u.nom AS client_nom, u.prenom AS client_prenom, u.telephone AS client_telephone,
              cm.nom_commerce, cm.adresse_commerce
       FROM commandes c
       JOIN users u ON c.client_id = u.id
       JOIN commerces cm ON c.commerce_id = cm.id
       WHERE c.id = ?`,
      [id]
    );

    if (commandes.length === 0) {
      return res.status(404).json({ message: 'Commande non trouvée.' });
    }

    const [produits] = await pool.query(
      `SELECT cp.quantite, cp.prix_unitaire, p.nom
       FROM commande_produits cp
       JOIN produits p ON cp.produit_id = p.id
       WHERE cp.commande_id = ?`,
      [id]
    );

    const [historique] = await pool.query(
      `SELECT statut, commentaire, created_at FROM historique_statuts
       WHERE commande_id = ? ORDER BY created_at ASC`,
      [id]
    );

    res.json({ ...commandes[0], produits, historique });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Affecter un livreur à une commande (par le commerçant)
exports.affecterLivreur = async (req, res) => {
  try {
    const { id } = req.params; // id de la commande
    const { livreur_id } = req.body;

    if (!livreur_id) {
      return res.status(400).json({ message: 'L\'identifiant du livreur est requis.' });
    }

    // Vérifier que le livreur existe et est disponible
    const [livreurs] = await pool.query('SELECT * FROM livreurs WHERE id = ? AND disponible = TRUE', [livreur_id]);
    if (livreurs.length === 0) {
      return res.status(400).json({ message: 'Ce livreur n\'est pas disponible.' });
    }

    await pool.query(
      'UPDATE commandes SET livreur_id = ?, statut = ? WHERE id = ?',
      [livreur_id, 'affectee', id]
    );

    await pool.query(
      `INSERT INTO historique_statuts (commande_id, statut, commentaire) VALUES (?, ?, ?)`,
      [id, 'affectee', `Livreur #${livreur_id} affecté`]
    );

    res.json({ message: 'Livreur affecté avec succès.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Mettre à jour le statut d'une commande (par le livreur ou le commerçant)
exports.mettreAJourStatut = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut, commentaire } = req.body;

    const statutsValides = ['en_attente', 'confirmee', 'affectee', 'en_cours', 'livree', 'annulee'];
    if (!statutsValides.includes(statut)) {
      return res.status(400).json({ message: 'Statut invalide.' });
    }

    await pool.query('UPDATE commandes SET statut = ? WHERE id = ?', [statut, id]);

    await pool.query(
      `INSERT INTO historique_statuts (commande_id, statut, commentaire) VALUES (?, ?, ?)`,
      [id, statut, commentaire || null]
    );

    // Si livrée, incrémenter le compteur du livreur
    if (statut === 'livree') {
      const [commandes] = await pool.query('SELECT livreur_id FROM commandes WHERE id = ?', [id]);
      if (commandes[0]?.livreur_id) {
        await pool.query(
          'UPDATE livreurs SET nombre_livraisons = nombre_livraisons + 1 WHERE id = ?',
          [commandes[0].livreur_id]
        );
      }
    }

    res.json({ message: 'Statut mis à jour avec succès.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};

// Statistiques pour le tableau de bord
exports.statistiques = async (req, res) => {
  try {
    const { role, id } = req.user;
    let whereClause = '';
    const params = [];

    if (role === 'commercant') {
      whereClause = 'WHERE cm.user_id = ?';
      params.push(id);
    }

    const [totalCommandes] = await pool.query(
      `SELECT COUNT(*) AS total FROM commandes c JOIN commerces cm ON c.commerce_id = cm.id ${whereClause}`,
      params
    );

    const [parStatut] = await pool.query(
      `SELECT c.statut, COUNT(*) AS total FROM commandes c
       JOIN commerces cm ON c.commerce_id = cm.id ${whereClause} GROUP BY c.statut`,
      params
    );

    const [chiffreAffaires] = await pool.query(
      `SELECT SUM(c.montant_total) AS total FROM commandes c
       JOIN commerces cm ON c.commerce_id = cm.id ${whereClause} AND c.statut = 'livree'`,
      params
    );

    const [livreursActifs] = await pool.query(
      `SELECT COUNT(*) AS total FROM livreurs WHERE disponible = TRUE`
    );

    res.json({
      total_commandes: totalCommandes[0].total,
      par_statut: parStatut,
      chiffre_affaires_gnf: chiffreAffaires[0].total || 0,
      livreurs_actifs: livreursActifs[0].total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.', error: error.message });
  }
};
