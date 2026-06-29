const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const commandeRoutes = require('./routes/commandeRoutes');
const commerceRoutes = require('./routes/commerceRoutes');

const app = express();

// Middlewares globaux
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/commandes', commandeRoutes);
app.use('/api/commerces', commerceRoutes);

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ message: 'API Gui Livraison opérationnelle ✅' });
});

// Gestion des routes non trouvées
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée.' });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🚚 Serveur Gui Livraison démarré sur le port ${PORT}`);
});
