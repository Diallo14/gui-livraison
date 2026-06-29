const express = require('express');
const router = express.Router();
const commerceController = require('../controllers/commerceController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', commerceController.listerCommerces);
router.get('/livreurs-disponibles', authenticate, authorize('commercant', 'admin'), commerceController.listerLivreursDisponibles);
router.get('/:id', commerceController.detailCommerce);
router.post('/produits', authenticate, authorize('commercant'), commerceController.ajouterProduit);

module.exports = router;
