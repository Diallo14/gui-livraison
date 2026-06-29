import { useState, useEffect } from 'react';
import { getCommandes, mettreAJourStatut } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const prochainStatut = {
  affectee: 'en_cours',
  en_cours: 'livree'
};

const actionLabel = {
  affectee: 'Démarrer la livraison',
  en_cours: 'Marquer comme livrée'
};

export default function LivreurDashboard() {
  const [commandes, setCommandes] = useState([]);
  const { user, logout } = useAuth();

  useEffect(() => {
    charger();
  }, []);

  const charger = async () => {
    const res = await getCommandes();
    setCommandes(res.data);
  };

  const handleAvancer = async (commande) => {
    const nouveauStatut = prochainStatut[commande.statut];
    if (!nouveauStatut) return;
    await mettreAJourStatut(commande.id, nouveauStatut);
    charger();
  };

  const statutLabel = {
    affectee: 'À récupérer', en_cours: 'En cours de livraison', livree: 'Livrée'
  };

  const commandesActives = commandes.filter(c => ['affectee', 'en_cours'].includes(c.statut));
  const commandesTerminees = commandes.filter(c => c.statut === 'livree');

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.logo}>Gui Livraison — Livreur</h2>
        <div>
          <span style={{ marginRight: 16 }}>{user?.prenom}</span>
          <button onClick={logout} style={styles.logoutBtn}>Déconnexion</button>
        </div>
      </header>

      <h3>Livraisons en cours ({commandesActives.length})</h3>
      <div style={styles.list}>
        {commandesActives.length === 0 && <p>Aucune livraison en cours pour le moment.</p>}
        {commandesActives.map((c) => (
          <div key={c.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <strong>Commande #{c.id}</strong>
              <span style={styles.badge}>{statutLabel[c.statut]}</span>
            </div>
            <p style={styles.muted}>Récupérer chez : {c.nom_commerce}</p>
            <p style={styles.muted}>Livrer à : {c.adresse_livraison}</p>
            <p>Montant à percevoir : {Number(c.montant_total + c.frais_livraison).toLocaleString()} GNF</p>
            <button style={styles.button} onClick={() => handleAvancer(c)}>
              {actionLabel[c.statut]}
            </button>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 32 }}>Historique des livraisons</h3>
      <div style={styles.list}>
        {commandesTerminees.map((c) => (
          <div key={c.id} style={styles.cardDone}>
            <span>Commande #{c.id} — {c.nom_commerce}</span>
            <span style={styles.badgeDone}>Livrée</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: 800, margin: '0 auto', padding: 20, fontFamily: 'Arial, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #0B6E2E', paddingBottom: 10 },
  logo: { color: '#0B6E2E', margin: 0 },
  logoutBtn: { background: 'none', border: '1px solid #ccc', borderRadius: 6, padding: '6px 12px', cursor: 'pointer' },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { border: '1px solid #eee', borderRadius: 10, padding: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.05)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { backgroundColor: '#D4AF37', color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 12 },
  badgeDone: { backgroundColor: '#0B6E2E', color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 12 },
  cardDone: { display: 'flex', justifyContent: 'space-between', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9' },
  muted: { color: '#777', fontSize: 14 },
  button: { marginTop: 10, padding: '10px 16px', backgroundColor: '#0B6E2E', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }
};
