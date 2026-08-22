import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useSocket = (restaurantId, onNewOrder, onOrderUpdated) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!restaurantId) return;
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('join_restaurant', restaurantId);

    if (onNewOrder) socketRef.current.on('new_order', onNewOrder);
    if (onOrderUpdated) socketRef.current.on('order_updated', onOrderUpdated);

    return () => socketRef.current?.disconnect();
  }, [restaurantId]);

  return socketRef.current;
};
