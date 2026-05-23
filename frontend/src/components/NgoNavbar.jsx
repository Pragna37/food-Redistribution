import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import NotificationPanel from './NgoNotification.jsx';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { notifications, connected } = useSocket();
  const unread = notifications.filter((n) => !n.isRead).length;
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-bark/10 bg-cream/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link to="/ngo/dashboard" className="flex items-center gap-2">
          <span className="text-2xl">🍲</span>
          <span className="font-display text-xl font-bold">FoodShare</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1 text-xs text-bark/60 md:inline-flex" data-testid="socket-status">
            <span className={`status-dot ${connected ? 'bg-leaf' : 'bg-bark/30'}`} />
            {connected ? 'Live' : 'Offline'}
          </span>
          <div className="relative">
            <button className="btn btn-outline" onClick={() => setOpen((v) => !v)} data-testid="notif-button">
              <span>🔔</span>
              {unread > 0 && (
                <span className="ml-1 rounded-full bg-ember px-2 py-0.5 text-xs font-bold text-cream" data-testid="notif-unread-count">{unread}</span>
              )}
            </button>
            {open && <NotificationPanel onClose={() => setOpen(false)} />}
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <div className="text-right">
              <div className="text-sm font-semibold" data-testid="user-orgname">{user?.orgName}</div>
              <div className="text-xs text-bark/60">{user?.orgType}</div>
            </div>
            <button className="btn btn-ghost" onClick={() => { logout(); navigate('/'); }} data-testid="logout-button">Logout</button>
          </div>
        </div>
      </div>
    </header>
  );
}
