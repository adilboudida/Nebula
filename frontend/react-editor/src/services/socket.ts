import { io, Socket } from "socket.io-client";
import { CursorPosition, ActiveUser } from "../types";

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();
  private currentSceneId: string | null = null;

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(
      process.env.REACT_APP_SOCKET_URL || "http://localhost:3001",
      {
        auth: { token },
        transports: ["websocket"],
      }
    );

    this.socket.on("connect", () => {
      console.log("Connected to server");
      this.emit("connected");
    });

    this.socket.on("disconnect", () => {
      console.log("Disconnected from server");
      this.currentSceneId = null;
      this.emit("disconnected");
    });

    this.socket.on("error", (error) => {
      console.error("Socket error:", error);
      this.emit("error", error);
    });

    this.socket.on("scene-joined", (data) => {
      this.emit("scene-joined", data);
    });

    this.socket.on("user-joined", (data) => {
      this.emit("user-joined", data);
    });

    this.socket.on("user-left", (data) => {
      this.emit("user-left", data);
    });

    this.socket.on("active-users", (users: ActiveUser[]) => {
      this.emit("active-users", users);
    });

    this.socket.on(
      "cursor-move",
      (data: { userId: string; username: string; cursor: CursorPosition }) => {
        this.emit("cursor-move", data);
      }
    );

    this.socket.on(
      "scene-edit",
      (data: {
        userId: string;
        username: string;
        operation: string;
        data: any;
        timestamp: number;
      }) => {
        this.emit("scene-edit", data);
      }
    );
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.currentSceneId = null;
    }
  }

  joinScene(sceneId: string): void {
    if (this.currentSceneId === sceneId) {
      console.log("Already in scene:", sceneId);
      return;
    }

    if (!this.socket?.connected) {
      console.log("Socket not connected, cannot join scene");
      return;
    }

    if (this.currentSceneId && this.currentSceneId !== sceneId) {
      this.leaveScene();
    }

    this.socket.emit("join-scene", { sceneId });
    this.currentSceneId = sceneId;
    console.log("Joining scene:", sceneId);
  }

  leaveScene(): void {
    if (this.socket?.connected && this.currentSceneId) {
      this.socket.emit("leave-scene");
      console.log("Leaving scene:", this.currentSceneId);
      this.currentSceneId = null;
    }
  }

  getCurrentSceneId(): string | null {
    return this.currentSceneId;
  }

  sendCursorMove(cursor: CursorPosition): void {
    if (this.socket?.connected) {
      this.socket.emit("cursor-move", cursor);
    }
  }

  sendSceneEdit(
    operation: string,
    data: any,
    userId: string = "unknown"
  ): void {
    if (this.socket?.connected) {
      this.socket.emit("scene-edit", {
        operation,
        data,
        userId,
        timestamp: Date.now(),
      });
    }
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback?: Function): void {
    if (!this.listeners.has(event)) {
      return;
    }

    if (callback) {
      const callbacks = this.listeners.get(event)!;
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    } else {
      this.listeners.delete(event);
    }
  }

  private emit(event: string, data?: any): void {
    if (this.listeners.has(event)) {
      this.listeners.get(event)!.forEach((callback) => callback(data));
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

const socketService = new SocketService();

export default socketService;
