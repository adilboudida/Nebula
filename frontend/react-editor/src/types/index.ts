export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  role: "admin" | "editor" | "viewer";
}

export interface Scene {
  id: string;
  name: string;
  description?: string;
  scene_data: SceneData;
  created_by: string;
  created_at: string;
  updated_at: string;
  is_public: boolean;
  thumbnail_url?: string;
}

export interface SceneData {
  objects: SceneObject[];
  layers: Layer[];
  animations: Animation[];
  metadata: {
    width: number;
    height: number;
    backgroundColor: string;
  };
}

export interface SceneObject {
  id: string;
  type: "sprite" | "text" | "shape" | "container";
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  alpha: number;
  visible: boolean;
  layerId: string;
  properties: Record<string, any>;
}

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  order: number;
}

export interface Animation {
  id: string;
  objectId: string;
  type: "position" | "scale" | "rotation" | "alpha";
  keyframes: Keyframe[];
  duration: number;
  loop: boolean;
}

export interface Keyframe {
  time: number;
  value: number;
  easing?: string;
}

export interface Comment {
  id: string;
  content: string;
  position?: { x: number; y: number };
  objectId?: string;
  userId: string;
  username: string;
  first_name: string;
  last_name: string;
  created_at: string;
  isResolved: boolean;
}

export interface Collaborator {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  permission: "owner" | "editor" | "viewer";
}

export interface SceneVersion {
  id: string;
  version_number: number;
  scene_data: SceneData;
  change_description?: string;
  created_by: string;
  created_at: string;
}

export interface CursorPosition {
  x: number;
  y: number;
  timestamp: number;
}

export interface ActiveUser {
  userId: string;
  username: string;
    firstName: string;
  lastName: string;
  cursor?: CursorPosition;
}

export interface EditOperation {
  type: "add" | "update" | "delete" | "move" | "resize" | "rotate";
  objectId: string;
  data: any;
  timestamp: number;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
