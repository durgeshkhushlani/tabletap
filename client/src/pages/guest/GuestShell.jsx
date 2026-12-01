import warm from '../../assets/food-bg-warm.svg';
import light from '../../assets/food-bg.svg';
import './Guest.css';

// Shared themed background for every guest screen.
export default function GuestShell({ center, children }) {
  return (
    <main
      className={`guest${center ? ' guest-center' : ''}`}
      style={{ '--food-warm': `url("${warm}")`, '--food-light': `url("${light}")` }}
    >
      {children}
    </main>
  );
}
