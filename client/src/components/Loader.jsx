import foodBg from '../assets/food-bg-warm.svg';
import './Loader.css';

// Full-screen loading state for the guest pages.
export default function Loader({ line = 'Warming up the kitchen for you…' }) {
  return (
    <div className="loader" role="status" style={{ '--food-bg': `url("${foodBg}")` }}>
      <div className="loader-ring">
        <span aria-hidden="true">🍲</span>
      </div>
      <p>{line}</p>
      <small>Good food is worth a tiny wait</small>
    </div>
  );
}
