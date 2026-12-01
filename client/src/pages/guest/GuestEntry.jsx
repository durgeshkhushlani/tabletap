import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client.js';
import GuestShell from './GuestShell.jsx';
import Loader from '../../components/Loader.jsx';

// QR target: /r/:slug/t/:table. Guest gives a name; no account needed.
export default function GuestEntry() {
  const { slug, table } = useParams();
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [name, setName] = useState(sessionStorage.getItem('tabletap_guest') || '');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/tables/public/${slug}/${table}`)
      .then((r) => setInfo(r.data))
      .catch(() => setError('This table or restaurant could not be found. Please scan the QR code again.'));
  }, [slug, table]);

  const start = (e) => {
    e.preventDefault();
    sessionStorage.setItem('tabletap_guest', name.trim());
    sessionStorage.setItem('tabletap_table', table);
    navigate(`/r/${slug}/menu`);
  };

  if (error) return <GuestShell center><div className="guest-panel error">{error}</div></GuestShell>;
  if (!info) return <Loader line="Finding your table…" />;

  return (
    <GuestShell center>
      <form className="guest-panel" onSubmit={start}>
        <div className="guest-emoji" aria-hidden="true">🍽️</div>
        <p className="guest-welcome">Welcome to</p>
        <h1>{info.restaurant.name}</h1>
        <span className="guest-chip">Table {info.table.number}</span>
        <p className="muted">Hungry? Tell us your name and pick something tasty.</p>
        <label htmlFor="guest-name">Your name</label>
        <input id="guest-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoFocus />
        <button className="primary guest-wide" disabled={!name.trim()}>View menu</button>
      </form>
    </GuestShell>
  );
}
