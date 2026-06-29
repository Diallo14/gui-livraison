import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../services/api';

export default function Register() {
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', telephone: '', mot_de_passe: '',
    role: 'client', adresse: '', ville: 'Conakry', nom_commerce: '', type_vehicule: 'moto'
  });
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);
    try {
      await register(form);
      navigate('/login');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l\'inscription.');
    } finally {
      setChargement(false);
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.form} onSubmit={handleSubmit}>
        <h1 style={styles.title}>Gui Livraison</h1>
        <p style={styles.subtitle}>Créer un compte</p>

        {erreur && <p style={styles.erreur}>{erreur}</p>}

        <select name="role" value={form.role} onChange={handleChange} style={styles.input}>
          <option value="client">Client</option>
          <option value="commercant">Commerçant</option>
          <option value="livreur">Livreur</option>
        </select>

        <input style={styles.input} name="prenom" placeholder="Prénom" onChange={handleChange} required />
        <input style={styles.input} name="nom" placeholder="Nom" onChange={handleChange} required />
        <input style={styles.input} name="email" type="email" placeholder="Email" onChange={handleChange} required />
        <input style={styles.input} name="telephone" placeholder="Téléphone" onChange={handleChange} required />
        <input style={styles.input} name="mot_de_passe" type="password" placeholder="Mot de passe" onChange={handleChange} required />
        <input style={styles.input} name="adresse" placeholder="Adresse" onChange={handleChange} />

        {form.role === 'commercant' && (
          <input style={styles.input} name="nom_commerce" placeholder="Nom du commerce" onChange={handleChange} required />
        )}

        {form.role === 'livreur' && (
          <select name="type_vehicule" value={form.type_vehicule} onChange={handleChange} style={styles.input}>
            <option value="moto">Moto</option>
            <option value="velo">Vélo</option>
            <option value="voiture">Voiture</option>
            <option value="a_pied">À pied</option>
          </select>
        )}

        <button style={styles.button} type="submit" disabled={chargement}>
          {chargement ? 'Création...' : 'S\'inscrire'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f5f5f5', padding: '20px' },
  form: { backgroundColor: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '340px', display: 'flex', flexDirection: 'column', gap: '12px' },
  title: { color: '#0B6E2E', textAlign: 'center', margin: 0 },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: '10px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  button: { padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#D4AF37', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' },
  erreur: { color: 'red', fontSize: '13px', textAlign: 'center' }
};
