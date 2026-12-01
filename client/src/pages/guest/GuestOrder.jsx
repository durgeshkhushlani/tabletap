import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client.js';
import GuestShell from './GuestShell.jsx';
import Loader from '../../components/Loader.jsx';

const STEPS = ['placed', 'preparing', 'ready', 'served'];
const ICON = { placed: '🧾', preparing: '👨‍🍳', ready: '🛎️', served: '😋', cancelled: '🙁' };
const STEP_NAME = { placed: 'Received', preparing: 'Preparing', ready: 'Ready', served: 'Served' };
const LABEL = {
  placed: 'Order received',
  preparing: 'Being prepared',
  ready: 'Ready, on its way',
  served: 'Served. Enjoy!',
  cancelled: 'Cancelled',
};

export default function GuestOrder() {
  const { slug, id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [askMessage, setAskMessage] = useState('');

  // Poll until the order reaches a final state.
  useEffect(() => {
    let timer;
    const load = () =>
      api.get(`/orders/${id}`)
        .then((r) => {
          setOrder(r.data);
          if (!['served', 'cancelled'].includes(r.data.status)) timer = setTimeout(load, 4000);
        })
        .catch(() => setError('Order not found'));
    load();
    return () => clearTimeout(timer);
  }, [id]);

  const ask = async () => {
    try {
      await api.post(`/orders/${id}/ask`);
      setAskMessage('Sent. The kitchen can see your request.');
    } catch (err) {
      setAskMessage(err.response?.data?.message || 'Could not send. Please ask a staff member.');
    }
  };

  if (error) return <GuestShell center><div className="guest-panel error">{error}</div></GuestShell>;
  if (!order) return <Loader line="Checking on your food…" />;

  return (
    <GuestShell center>
    <div className="guest-panel">
      <div className="guest-emoji" aria-hidden="true">{ICON[order.status]}</div>
      <div className="muted">Order #{order.orderNumber ?? id.slice(-4)}</div>
      <h1>{LABEL[order.status]}</h1>
      <p className="muted">Table {order.tableNumber} · {order.guestName}</p>
      {order.status !== 'cancelled' && (
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i <= STEPS.indexOf(order.status) ? 'done' : ''}>{STEP_NAME[s]}</li>
          ))}
        </ol>
      )}
      <ul className="bill">
        {order.items.map((i, idx) => (
          <li key={idx}>{i.quantity} × {i.name} <span className="muted">({i.price} each)</span></li>
        ))}
      </ul>
      <strong className="total">Total (incl. tax): {order.total}</strong>
      {!['served', 'cancelled'].includes(order.status) && (
        <p><button className="guest-wide" onClick={ask}>Ask for update</button></p>
      )}
      {askMessage && <p className="muted" role="status">{askMessage}</p>}
      <Link className="guest-more" to={`/r/${slug}/menu`}>Order more</Link>
    </div>
    </GuestShell>
  );
}
