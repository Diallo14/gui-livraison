import { useState, useEffect } from 'react';
import { getCommandes, getLivreursDisponibles, affecterLivreur, getStatistiques } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function CommerceDashboard() {
  const [commandes, setCommandes] = useState([]);
  const [livreurs, setLivreurs] = useState([]);
  const [stats, setStats] = useState(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    charger();
  }, []);

  const charger = async () => {
    const [resCommandes, resLivreurs, resStats] = await Promise.all([
      getCommandes(),
      getLivreursDisponibles(),
      getStatistiques()
    ]);
    setCommandes(resCommandes.data);
    setLivreurs(resLivreurs.data);
    setStats(resStats.data);
  };

  const handleAffecter = async (commandeId, livreurId) => {
    if (!livreurId) return;
    await affecterLivreur(commandeId, livreurId);
    charger();
  };

  const statutLabel = {
    en_attente: 'En attente', confirmee: 'Confirmée', affectee: 'Livreur affecté',
    en_cours: 'En cours', livree: 'Livrée', annulee: 'Annulée'
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.logo}>Gui Livraison — Commerçant</h2>
        <div>
          <span style={{ marginRight: 16 }}>{user?.prenom}</span>
          <button onClick={logout} style={styles.logoutBtn}>Déconnexion</button>
        </div>
      </header>

      {stats && (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <h3>{stats.total_commandes}</h3>
            <p>Commandes totales</p>
          </div>
          <div style={styles.statCard}>
            <h3>{Number(stats.chiffre_affaires_gnf).toLocaleString()} GNF</h3>
            <p>Chiffre d'affaires</p>
          </div>
          <div style={styles.statCard}>
            <h3>{stats.livreurs_actifs}</h3>
            <p>Livreurs disponibles</p>
          </div>
        </div>
      )}

      <h3>Commandes reçues</h3>
      <div style={styles.list}>
        {commandes.map((c) => (
          <div key={c.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <strong>Commande #{c.id} — {c.client_prenom} {c.client_nom}</strong>
              <span style={styles.badge}>{statutLabel[c.statut]}</span>
            </div>
            <p>Montant : {Number(c.montant_total).toLocaleString()} GNF</p>
            <p style={styles.muted}>Adresse : {c.adresse_livraison}</p>

            {c.statut === 'en_attente' && (
              <select
                defaultValue=""
                onChange={(e) => handleAffecter(c.id, e.target.value)}
                style={styles.select}
              >
                <option value="" disabled>Affecter un livreur...</option>
                {livreurs.map((l) => (
                  <option key={l.id} value={l.id}>{l.prenom} {l.nom} ({l.type_vehicule})</option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: 900, margin: '0 auto', padding: 20, fontFamily: 'Arial, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #0B6E2E', paddingBottom: 10 },
  logo: { color: '#0B6E2E', margin: 0 },
  logoutBtn: { background: 'none', border: '1px solid #ccc', borderRadius: 6, padding: '6px 12px', cursor: 'pointer' },
  statsGrid: { display: 'flex', gap: 16, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: '#fff', border: '1px solid #eee', borderRadius: 10, padding: 16, textAlign: 'center' },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { border: '1px solid #eee', borderRadius: 10, padding: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.05)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { backgroundColor: '#D4AF37', color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 12 },
  muted: { color: '#777', fontSize: 14 },
  select: { marginTop: 8, padding: 8, borderRadius: 6, border: '1px solid #ddd' }
};
