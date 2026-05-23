import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { API_BASE } from '../api/api';
import api from '../api/api';

const SocketContext = createContext(null);
const SOCKET_URL = API_BASE.replace(/\/api\/?$/, "");

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token || !user) return;
    const s = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = s;
    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));
    s.on('notification', (n) => {
      setNotifications((prev) => [n, ...prev].slice(0, 50));
    });

    // initial load
    api
      .get('/notifications')
      .then(({ data }) => setNotifications(data.notifications || []))
      .catch(() => {});

    return () => { s.disconnect(); socketRef.current = null; };
  }, [user]);

  async function markAllRead() {
    await api.post('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  return (
    <SocketContext.Provider value={{ notifications, connected, markAllRead, setNotifications }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
