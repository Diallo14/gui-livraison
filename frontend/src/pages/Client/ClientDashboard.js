import { useState, useEffect } from 'react';
import { getCommerces, getCommandes, creerCommande } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ClientDashboard() {
  const [commandes, setCommandes] = useState([]);
  const [commerces, setCommerces] = useState([]);
  const [vue, setVue] = useState('commandes'); // 'commandes' ou 'nouvelle'
  const { user, logout } = useAuth();

  useEffect(() => {
    chargerCommandes();
    chargerCommerces();
  }, []);

  const chargerCommandes = async () => {
    const res = await getCommandes();
    setCommandes(res.data);
  };

  const chargerCommerces = async () => {
    const res = await getCommerces();
    setCommerces(res.data);
  };

  const statutLabel = {
    en_attente: 'En attente',
    confirmee: 'Confirmée',
    affectee: 'Livreur affecté',
    en_cours: 'En cours de livraison',
    livree: 'Livrée',
    annulee: 'Annulée'
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.logo}>Gui Livraison</h2>
        <div>
          <span style={{ marginRight: 16 }}>Bonjour, {user?.prenom}</span>
          <button onClick={logout} style={styles.logoutBtn}>Déconnexion</button>
        </div>
      </header>

      <div style={styles.tabs}>
        <button
          style={vue === 'commandes' ? styles.tabActive : styles.tab}
          onClick={() => setVue('commandes')}
        >Mes commandes</button>
        <button
          style={vue === 'nouvelle' ? styles.tabActive : styles.tab}
          onClick={() => setVue('nouvelle')}
        >Commerces disponibles</button>
      </div>

      {vue === 'commandes' && (
        <div style={styles.list}>
          {commandes.length === 0 && <p>Vous n'avez pas encore de commande.</p>}
          {commandes.map((c) => (
            <div key={c.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <strong>{c.nom_commerce}</strong>
                <span style={styles.badge}>{statutLabel[c.statut]}</span>
              </div>
              <p>Montant : {Number(c.montant_total).toLocaleString()} GNF</p>
              <p style={styles.muted}>Livraison : {c.adresse_livraison}</p>
            </div>
          ))}
        </div>
      )}

      {vue === 'nouvelle' && (
        <div style={styles.list}>
          {commerces.map((cm) => (
            <div key={cm.id} style={styles.card}>
              <strong>{cm.nom_commerce}</strong>
              <p style={styles.muted}>{cm.categorie} — {cm.adresse_commerce}</p>
              <p style={styles.muted}>Horaires : {cm.horaires_ouverture}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: 800, margin: '0 auto', padding: 20, fontFamily: 'Arial, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #0B6E2E', paddingBottom: 10 },
  logo: { color: '#0B6E2E', margin: 0 },
  logoutBtn: { background: 'none', border: '1px solid #ccc', borderRadius: 6, padding: '6px 12px', cursor: 'pointer' },
  tabs: { display: 'flex', gap: 10, marginBottom: 20 },
  tab: { padding: '8px 16px', borderRadius: 8, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' },
  tabActive: { padding: '8px 16px', borderRadius: 8, border: '1px solid #0B6E2E', background: '#0B6E2E', color: '#fff', cursor: 'pointer' },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { border: '1px solid #eee', borderRadius: 10, padding: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.05)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { backgroundColor: '#D4AF37', color: '#fff', padding: '4px 10px', borderRadius: 20, fontSize: 12 },
  muted: { color: '#777', fontSize: 14 }
};
