import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket: Socket | null = null;

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io('http://localhost:3001', {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinScene(sceneId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join-scene', { sceneId });
    }
  }

  leaveScene(): void {
    if (this.socket?.connected) {
      this.socket.emit('leave-scene');
    }
  }

  onSceneJoined(): Observable<any> {
    return new Observable((observer) => {
      if (this.socket) {
        this.socket.on('scene-joined', (data) => observer.next(data));
      }
    });
  }

  onUserJoined(): Observable<any> {
    return new Observable((observer) => {
      if (this.socket) {
        this.socket.on('user-joined', (data) => observer.next(data));
      }
    });
  }

  onUserLeft(): Observable<any> {
    return new Observable((observer) => {
      if (this.socket) {
        this.socket.on('user-left', (data) => observer.next(data));
      }
    });
  }

  onActiveUsers(): Observable<any[]> {
    return new Observable((observer) => {
      if (this.socket) {
        this.socket.on('active-users', (users) => observer.next(users));
      }
    });
  }

  onCursorMove(): Observable<any> {
    return new Observable((observer) => {
      if (this.socket) {
        this.socket.on('cursor-move', (data) => observer.next(data));
      }
    });
  }

  onSceneEdit(): Observable<any> {
    return new Observable((observer) => {
      if (this.socket) {
        this.socket.on('scene-edit', (data) => observer.next(data));
      }
    });
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}
