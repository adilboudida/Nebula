import { AxiosResponse } from "axios";
import { User, Scene, Comment, Collaborator, SceneVersion } from "../types";
import axiosInstance from "../utils/axios";

export const authApi = {
  register: (userData: {
    email: string;
    password: string;
    username: string;
    firstName: string;
    lastName: string;
  }): Promise<AxiosResponse<{ user: User; token: string; message: string }>> =>
    axiosInstance.post("/auth/register", userData),

  login: (credentials: {
    email: string;
    password: string;
  }): Promise<AxiosResponse<{ user: User; token: string; message: string }>> =>
    axiosInstance.post("/auth/login", credentials),

  getProfile: (): Promise<AxiosResponse<User>> => axiosInstance.get("/auth/profile"),

  getMe: (): Promise<AxiosResponse<User>> => axiosInstance.get("/auth/me"),

  updateProfile: (updates: {
    username?: string;
    firstName?: string;
    lastName?: string;
  }): Promise<AxiosResponse<{ user: User; message: string }>> =>
    axiosInstance.put("/auth/profile", updates),

  changePassword: (passwords: {
    currentPassword: string;
    newPassword: string;
  }): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.put("/auth/change-password", passwords),
};

export const sceneApi = {
  createScene: (sceneData: {
    name: string;
    description?: string;
    scene_data: any;
    is_public?: boolean;
    thumbnail_url?: string;
  }): Promise<AxiosResponse<{ scene: Scene; message: string }>> =>
    axiosInstance.post("/scenes", sceneData),

  getScenes: (params?: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<AxiosResponse<{ scenes: Scene[]; pagination: any }>> =>
    axiosInstance.get("/scenes", { params }),

  getPublicScenes: (params?: {
    page?: number;
    limit?: number;
  }): Promise<AxiosResponse<{ scenes: Scene[]; pagination: any }>> =>
    axiosInstance.get("/scenes/public", { params }),

  getScene: (
    id: string,
  ): Promise<
    AxiosResponse<{
      scene: Scene;
      collaborators: Collaborator[];
      comments: Comment[];
      unresolvedComments: number;
    }>
  > => axiosInstance.get(`/scenes/${id}`),

  updateScene: (
    id: string,
    updates: {
      name?: string;
      description?: string;
      scene_data?: any;
      is_public?: boolean;
      thumbnail_url?: string;
      change_description?: string;
    },
  ): Promise<AxiosResponse<{ scene: Scene; message: string }>> =>
    axiosInstance.put(`/scenes/${id}`, updates),

  deleteScene: (id: string): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.delete(`/scenes/${id}`),

  getVersions: (
    id: string,
  ): Promise<AxiosResponse<{ versions: SceneVersion[] }>> =>
    axiosInstance.get(`/scenes/${id}/versions`),

  getVersion: (
    id: string,
    versionNumber: number,
  ): Promise<AxiosResponse<{ version: SceneVersion }>> =>
    axiosInstance.get(`/scenes/${id}/versions/${versionNumber}`),

  getCollaborators: (
    id: string,
  ): Promise<AxiosResponse<{ collaborators: Collaborator[] }>> =>
    axiosInstance.get(`/scenes/${id}/collaborators`),

  addCollaborator: (
    id: string,
    data: { userId: string; permission: "editor" | "viewer" },
  ): Promise<AxiosResponse<{ collaborator: Collaborator; message: string }>> =>
    axiosInstance.post(`/scenes/${id}/collaborators`, data),

  updateCollaborator: (
    id: string,
    userId: string,
    data: { permission: "editor" | "viewer" },
  ): Promise<AxiosResponse<{ collaborator: Collaborator; message: string }>> =>
    axiosInstance.put(`/scenes/${id}/collaborators/${userId}`, data),

  removeCollaborator: (
    id: string,
    userId: string,
  ): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.delete(`/scenes/${id}/collaborators/${userId}`),
};

export const commentApi = {
  createComment: (
    sceneId: string,
    data: {
      content: string;
      position?: { x: number; y: number };
      objectId?: string;
    },
  ): Promise<AxiosResponse<{ comment: Comment; message: string }>> =>
    axiosInstance.post(`/comments/${sceneId}`, data),

  getComments: (
    sceneId: string,
  ): Promise<AxiosResponse<{ comments: Comment[] }>> =>
    axiosInstance.get(`/comments/${sceneId}`),

  updateComment: (
    commentId: string,
    updates: {
      content?: string;
      isResolved?: boolean;
    },
  ): Promise<AxiosResponse<{ comment: Comment; message: string }>> =>
    axiosInstance.put(`/comments/${commentId}`, updates),

  deleteComment: (
    commentId: string,
  ): Promise<AxiosResponse<{ message: string }>> =>
    axiosInstance.delete(`/comments/${commentId}`),

  markAsResolved: (
    commentId: string,
  ): Promise<AxiosResponse<{ comment: Comment; message: string }>> =>
    axiosInstance.put(`/comments/${commentId}/resolve`),
};

export default axiosInstance;
