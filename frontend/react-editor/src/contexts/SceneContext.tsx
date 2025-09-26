import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Scene, SceneData, ActiveUser, Comment } from "../types";
import { sceneApi, commentApi } from "../services/api";
import socketService from "../services/socket";

interface SceneContextType {
  currentScene: Scene | null;
  sceneData: SceneData | null;
  activeUsers: ActiveUser[];
  comments: Comment[];
  loading: boolean;
  error: string | null;
  setCurrentScene: (scene: Scene | null) => void;
  updateSceneData: (data: SceneData) => void;
  saveScene: () => Promise<void>;
  addComment: (
    content: string,
    position?: { x: number; y: number },
    objectId?: string
  ) => Promise<void>;
  updateComment: (
    commentId: string,
    updates: { content?: string; isResolved?: boolean }
  ) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  markCommentAsResolved: (commentId: string) => Promise<void>;
}

const SceneContext = createContext<SceneContextType | undefined>(undefined);

export const useScene = () => {
  const context = useContext(SceneContext);
  if (context === undefined) {
    throw new Error("useScene must be used within a SceneProvider");
  }
  return context;
};

interface SceneProviderProps {
  children: ReactNode;
}

export const SceneProvider: React.FC<SceneProviderProps> = ({ children }) => {
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [sceneData, setSceneData] = useState<SceneData | null>(null);
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleSceneJoined = (data: { sceneId: string }) => {
      console.log("Joined scene:", data.sceneId);
    };

    const handleUserJoined = (data: {
      userId: string;
      username: string;
      firstName: string;
      lastName: string;
    }) => {
      setActiveUsers((prev) => [
        ...prev.filter((u) => u.userId !== data.userId),
        {
          userId: data.userId,
          username: data.username,
          firstName: data.firstName,
          lastName: data.lastName,
        },
      ]);
    };

    const handleUserLeft = (data: { userId: string; username: string }) => {
      setActiveUsers((prev) => prev.filter((u) => u.userId !== data.userId));
    };

    const handleActiveUsers = (users: ActiveUser[]) => {
      setActiveUsers(users);
    };

    const handleCursorMove = (data: {
      userId: string;
      username: string;
      cursor: any;
    }) => {
      setActiveUsers((prev) =>
        prev.map((user) =>
          user.userId === data.userId ? { ...user, cursor: data.cursor } : user
        )
      );
    };

    const handleSceneEdit = (data: {
      userId: string;
      username: string;
      operation: string;
      data: any;
      timestamp: number;
    }) => {
      if (data.operation === "update" && data.data) {
        setSceneData(data.data);
      }
    };

    socketService.on("scene-joined", handleSceneJoined);
    socketService.on("user-joined", handleUserJoined);
    socketService.on("user-left", handleUserLeft);
    socketService.on("active-users", handleActiveUsers);
    socketService.on("cursor-move", handleCursorMove);
    socketService.on("scene-edit", handleSceneEdit);

    return () => {
      socketService.off("scene-joined", handleSceneJoined);
      socketService.off("user-joined", handleUserJoined);
      socketService.off("user-left", handleUserLeft);
      socketService.off("active-users", handleActiveUsers);
      socketService.off("cursor-move", handleCursorMove);
      socketService.off("scene-edit", handleSceneEdit);
    };
  }, []);

  useEffect(() => {
    const handleSceneChange = async () => {
      if (currentScene) {
        if (socketService.getCurrentSceneId() !== currentScene.id) {
          const defaultSceneData: SceneData = {
            objects: [],
            layers: [
              {
                id: "default",
                name: "Default Layer",
                visible: true,
                locked: false,
                order: 0,
              },
            ],
            animations: [],
            metadata: {
              width: 800,
              height: 600,
              backgroundColor: "#ffffff",
            },
          };

          setSceneData(currentScene.scene_data || defaultSceneData);
          socketService.joinScene(currentScene.id);

          try {
            const response = await commentApi.getComments(currentScene.id);
            setComments(response.data.comments);
          } catch (error: any) {
            console.error("Failed to load comments:", error);
          }
        }
      } else {
        socketService.leaveScene();
        setSceneData(null);
        setComments([]);
        setActiveUsers([]);
      }
    };

    handleSceneChange();
  }, [currentScene]);

  useEffect(() => {
    return () => {
      socketService.leaveScene();
    };
  }, []);

  const updateSceneData = (data: SceneData) => {
    setSceneData(data);
    if (currentScene) {
      socketService.sendSceneEdit("update", data);
    }
  };

  const saveScene = async (): Promise<void> => {
    if (!currentScene || !sceneData) return;

    try {
      setLoading(true);
      setError(null);

      await sceneApi.updateScene(currentScene.id, {
        scene_data: sceneData,
        change_description: "Scene saved",
      });
    } catch (error: any) {
      setError(error.response?.data?.error || "Failed to save scene");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (
    content: string,
    position?: { x: number; y: number },
    objectId?: string
  ): Promise<void> => {
    if (!currentScene) return;

    try {
      const response = await commentApi.createComment(currentScene.id, {
        content,
        position,
        objectId,
      });

      setComments((prev) => [...prev, response.data.comment]);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Failed to add comment");
    }
  };

  const updateComment = async (
    commentId: string,
    updates: { content?: string; isResolved?: boolean }
  ): Promise<void> => {
    try {
      const response = await commentApi.updateComment(commentId, updates);

      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId ? response.data.comment : comment
        )
      );
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error || "Failed to update comment"
      );
    }
  };

  const deleteComment = async (commentId: string): Promise<void> => {
    try {
      await commentApi.deleteComment(commentId);

      setComments((prev) => prev.filter((comment) => comment.id !== commentId));
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error || "Failed to delete comment"
      );
    }
  };

  const markCommentAsResolved = async (commentId: string): Promise<void> => {
    try {
      const response = await commentApi.markAsResolved(commentId);

      setComments((prev) =>
        prev.map((comment) =>
          comment.id === commentId ? response.data.comment : comment
        )
      );
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error || "Failed to mark comment as resolved"
      );
    }
  };

  const value: SceneContextType = {
    currentScene,
    sceneData,
    activeUsers,
    comments,
    loading,
    error,
    setCurrentScene,
    updateSceneData,
    saveScene,
    addComment,
    updateComment,
    deleteComment,
    markCommentAsResolved,
  };

  return (
    <SceneContext.Provider value={value}>{children}</SceneContext.Provider>
  );
};
