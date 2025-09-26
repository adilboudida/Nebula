const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Scene = require("../models/Scene");

class CollaborationService {
  constructor() {
    this.activeUsers = new Map();
    this.sceneRooms = new Map();
  }

  async authenticateSocket(socket, next) {
    try {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.split(" ")[1];

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);

      if (!user || !user.is_active) {
        return next(new Error("Authentication error: Invalid user"));
      }

      socket.userId = user.id;
      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Authentication error: Invalid token"));
    }
  }

  handleConnection(socket) {
    console.log(`User ${socket.user.username} connected`);

    this.activeUsers.set(socket.userId, {
      socket,
      user: socket.user,
      currentScene: null,
      cursor: null,
      lastSeen: new Date(),
    });

    socket.on("join-scene", async (data) => {
      await this.handleJoinScene(socket, data);
    });

    socket.on("leave-scene", () => {
      this.handleLeaveScene(socket);
    });

    socket.on("cursor-move", (data) => {
      this.handleCursorMove(socket, data);
    });

    socket.on("scene-edit", async (data) => {
      await this.handleSceneEdit(socket, data);
    });

    socket.on("disconnect", () => {
      this.handleDisconnect(socket);
    });
  }

  async handleJoinScene(socket, data) {
    try {
      const { sceneId } = data;

      const hasPermission = await Scene.hasPermission(
        sceneId,
        socket.userId,
        "viewer",
      );
      if (!hasPermission) {
        socket.emit("error", { message: "Access denied to scene" });
        return;
      }

      this.handleLeaveScene(socket);

      socket.join(`scene-${sceneId}`);

      const userInfo = this.activeUsers.get(socket.userId);
      if (userInfo) {
        userInfo.currentScene = sceneId;
      }

      const sceneRoom = this.sceneRooms.get(sceneId) || new Set();
      sceneRoom.add(socket.userId);
      this.sceneRooms.set(sceneId, sceneRoom);

      socket.emit("scene-joined", { sceneId });

      socket.to(`scene-${sceneId}`).emit("user-joined", {
        userId: socket.userId,
        username: socket.user.username,
        firstName: socket.user.first_name,
        lastName: socket.user.last_name,
      });

      const activeUsersInScene = Array.from(sceneRoom)
        .map((userId) => {
          const userInfo = this.activeUsers.get(userId);
          return userInfo
            ? {
                userId: userInfo.user.id,
                username: userInfo.user.username,
                firstName: userInfo.user.first_name,
                lastName: userInfo.user.last_name,
                cursor: userInfo.cursor,
              }
            : null;
        })
        .filter(Boolean);

      socket.emit("active-users", activeUsersInScene);
    } catch (error) {
      console.error("Error joining scene:", error);
      socket.emit("error", { message: "Failed to join scene" });
    }
  }

  handleLeaveScene(socket) {
    const userInfo = this.activeUsers.get(socket.userId);
    if (userInfo && userInfo.currentScene) {
      const sceneId = userInfo.currentScene;
      socket.leave(`scene-${sceneId}`);

      const sceneRoom = this.sceneRooms.get(sceneId);
      if (sceneRoom) {
        sceneRoom.delete(socket.userId);
        if (sceneRoom.size === 0) {
          this.sceneRooms.delete(sceneId);
        }
      }

      socket.to(`scene-${sceneId}`).emit("user-left", {
        userId: socket.userId,
        username: socket.user.username,
      });

      userInfo.currentScene = null;
      userInfo.cursor = null;
    }
  }

  handleCursorMove(socket, data) {
    const userInfo = this.activeUsers.get(socket.userId);
    if (userInfo && userInfo.currentScene) {
      userInfo.cursor = data;
      userInfo.lastSeen = new Date();

      socket.to(`scene-${userInfo.currentScene}`).emit("cursor-move", {
        userId: socket.userId,
        username: socket.user.username,
        cursor: data,
      });
    }
  }

  async handleSceneEdit(socket, data) {
    try {
      const userInfo = this.activeUsers.get(socket.userId);
      if (!userInfo || !userInfo.currentScene) {
        socket.emit("error", { message: "Not in a scene" });
        return;
      }

      const sceneId = userInfo.currentScene;
      const hasPermission = await Scene.hasPermission(
        sceneId,
        socket.userId,
        "editor",
      );

      if (!hasPermission) {
        socket.emit("error", { message: "No edit permission" });
        return;
      }

      const { operation, data: operationData, timestamp } = data;

      const editData = {
        userId: socket.userId,
        username: socket.user.username,
        operation,
        data: operationData,
        timestamp: timestamp || Date.now(),
      };

      socket.to(`scene-${sceneId}`).emit("scene-edit", editData);

      if (operation === "save") {
        await Scene.update(sceneId, { scene_data: operationData });
        await Scene.createVersion(
          sceneId,
          operationData,
          socket.userId,
          "Real-time edit",
        );
      }
    } catch (error) {
      console.error("Error handling scene edit:", error);
      socket.emit("error", { message: "Failed to process edit" });
    }
  }

  handleDisconnect(socket) {
    console.log(`User ${socket.user?.username} disconnected`);

    this.handleLeaveScene(socket);
    this.activeUsers.delete(socket.userId);
  }

  getActiveUsersInScene(sceneId) {
    const sceneRoom = this.sceneRooms.get(sceneId);
    if (!sceneRoom) return [];

    return Array.from(sceneRoom)
      .map((userId) => {
        const userInfo = this.activeUsers.get(userId);
        return userInfo
          ? {
              userId: userInfo.user.id,
              username: userInfo.user.username,
              firstName: userInfo.user.first_name,
              lastName: userInfo.user.last_name,
              cursor: userInfo.cursor,
              lastSeen: userInfo.lastSeen,
            }
          : null;
      })
      .filter(Boolean);
  }

  getActiveUsersCount() {
    return this.activeUsers.size;
  }

  getActiveScenesCount() {
    return this.sceneRooms.size;
  }
}

module.exports = new CollaborationService();
