const express = require('express');
const router = express.Router();
const commandeController = require('../controllers/commandeController');
const { authenticate, authorize } = require('../middleware/auth');

// Toutes les routes nécessitent d'être connecté
router.use(authenticate);

router.post('/', authorize('client'), commandeController.creerCommande);
router.get('/', commandeController.listerCommandes);
router.get('/statistiques', authorize('commercant', 'admin'), commandeController.statistiques);
router.get('/:id', commandeController.detailCommande);
router.patch('/:id/affecter-livreur', authorize('commercant', 'admin'), commandeController.affecterLivreur);
router.patch('/:id/statut', authorize('livreur', 'commercant', 'admin'), commandeController.mettreAJourStatut);

module.exports = router;
