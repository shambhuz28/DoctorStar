import { io } from 'socket.io-client'
import { API_BASE_URL } from './api'

let socket

function getSocketUrl() {
  return import.meta.env.VITE_SOCKET_URL ||
         'https://star-management-backend.onrender.com'
}

function getSocket() {
  if (!socket) {
    socket = io(getSocketUrl(), {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    })
  }

  return socket
}

export function subscribeToRealtimeChanges(handler) {
  const activeSocket = getSocket()
  activeSocket.on('data:changed', handler)

  return () => {
    activeSocket.off('data:changed', handler)
  }
}
