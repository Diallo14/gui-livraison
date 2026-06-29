import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleToPath = {
  client: '/client',
  commercant: '/commerce',
  livreur: '/livreur',
  admin: '/commerce'
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);
    try {
      const user = await login(email, motDePasse);
      navigate(roleToPath[user.role] || '/');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur de connexion.');
    } finally {
      setChargement(false);
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.form} onSubmit={handleSubmit}>
        <h1 style={styles.title}>Gui Livraison</h1>
        <p style={styles.subtitle}>Connexion à votre compte</p>

        {erreur && <p style={styles.erreur}>{erreur}</p>}

        <input
          style={styles.input}
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          style={styles.input}
          type="password"
          placeholder="Mot de passe"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          required
        />
        <button style={styles.button} type="submit" disabled={chargement}>
          {chargement ? 'Connexion...' : 'Se connecter'}
        </button>

        <p style={styles.lien}>
          Pas encore de compte ? <a href="/register" style={styles.lienA}>Créer un compte</a>
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f5f5f5'
  },
  form: {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    width: '320px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  title: {
    color: '#0B6E2E',
    textAlign: 'center',
    margin: 0
  },
  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: '10px'
  },
  input: {
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '14px'
  },
  button: {
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0B6E2E',
    color: '#fff',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '14px'
  },
  erreur: {
    color: 'red',
    fontSize: '13px',
    textAlign: 'center'
  },
  lien: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#666',
    marginTop: '4px'
  },
  lienA: {
    color: '#0B6E2E',
    fontWeight: 'bold',
    textDecoration: 'none'
  }
};
