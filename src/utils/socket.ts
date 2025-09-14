// src/utils/socket.ts
import { io, Socket } from 'socket.io-client';

class SocketManager {
  private socket: Socket | null = null;
  private isConnected = false;

  connect(token?: string) {
    if (this.socket?.connected) return this.socket;

    this.socket = io('https://api.cricket-live.com', {
      auth: token ? { token } : undefined,
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      this.isConnected = true;
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
      console.log('Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  subscribeToMatch(matchId: string) {
    if (this.socket) {
      this.socket.emit('subscribe_match', { matchId });
    }
  }

  unsubscribeFromMatch(matchId: string) {
    if (this.socket) {
      this.socket.emit('unsubscribe_match', { matchId });
    }
  }

  onMatchUpdate(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('match_update', callback);
    }
  }

  offMatchUpdate(callback?: (data: any) => void) {
    if (this.socket) {
      this.socket.off('match_update', callback);
    }
  }

  get connected() {
    return this.isConnected;
  }
}

export const socketManager = new SocketManager();