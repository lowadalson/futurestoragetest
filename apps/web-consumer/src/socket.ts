import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const url = (import.meta.env.VITE_WS_URL as string | undefined) ?? 'http://localhost:4000';
    socket = io(url, { transports: ['websocket', 'polling'], autoConnect: true });
  }
  return socket;
}

export function joinRoom(room: string) {
  const s = getSocket();
  s.emit('subscribe', { room });
}
