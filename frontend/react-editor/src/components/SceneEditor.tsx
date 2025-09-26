import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  Box,
  Toolbar,
  Button,
  IconButton,
  Typography,
  Divider,
  Tooltip,
  Alert,
  Tabs,
  Tab,
} from "@mui/material";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Save as SaveIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  ArrowBack as ArrowBackIcon,
  People as PeopleIcon,
} from "@mui/icons-material";
import PixiCanvas from "./PixiCanvas";
import ObjectPanel from "./ObjectPanel";
import LayerPanel from "./LayerPanel";
import PropertyPanel from "./PropertyPanel";
import CommentPanel from "./CommentPanel";
import SpriteLibrary from "./SpriteLibrary";
import AnimationPanel from "./AnimationPanel";
import { SceneObject, ActiveUser, SceneData } from "../types";
import { useScene } from "../contexts/SceneContext";
import { useToast } from "../contexts/ToastContext";
import socketService from "../services/socket";
import { historyService } from "../services/historyService";

interface SceneEditorProps {
  onBackToBrowser: () => void;
}

const SceneEditor: React.FC<SceneEditorProps> = ({ onBackToBrowser }) => {
  const {
    currentScene,
    sceneData,
    saveScene,
    updateSceneData,
    setCurrentScene,
    loading,
    error,
  } = useScene();
  const [selectedObject, setSelectedObject] = useState<SceneObject | null>(
    null
  );
  const [showComments, setShowComments] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "objects" | "sprites" | "animations"
  >("objects");
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const { showSuccess, showError } = useToast();

  const defaultScene = useMemo(
    () => ({
      id: "default-scene",
      name: "Default Scene",
      description: "Default scene for development",
      scene_data: {
        objects: [
          {
            id: "test-object-1",
            type: "sprite" as const,
            x: 150,
            y: 150,
            width: 100,
            height: 100,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            alpha: 1,
            visible: true,
            layerId: "default",
            properties: {
              texture:
                "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
            },
          },
        ],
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
      },
      created_by: "system",
      created_at: "2024-01-01T00:00:00.000Z",
      updated_at: "2024-01-01T00:00:00.000Z",
      is_public: false,
    }),
    []
  );

  useEffect(() => {
    console.log("=== SCENE EDITOR SCENE CHECK ===");
    console.log("Current scene:", currentScene?.id);
    console.log("Scene data:", sceneData);
    console.log("Scene objects count:", sceneData?.objects?.length || 0);
    if (!currentScene) {
      console.log("Setting default scene");
      setCurrentScene(defaultScene);
    }
    console.log("=== END SCENE EDITOR SCENE CHECK ===");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentScene, defaultScene, sceneData]);

  const handleObjectSelect = useCallback((object: SceneObject | null) => {
    setSelectedObject(object);
  }, []);

  const sceneDataRef = useRef<SceneData | null>(null);
  const updateSceneDataRef = useRef<((data: SceneData) => void) | null>(null);

  useEffect(() => {
    sceneDataRef.current = sceneData;
  }, [sceneData]);

  useEffect(() => {
    updateSceneDataRef.current = updateSceneData;
  }, [updateSceneData]);

  const handleObjectUpdate = useCallback((object: SceneObject) => {
    const currentSceneData = sceneDataRef.current;
    const currentUpdateSceneData = updateSceneDataRef.current;

    if (!currentSceneData || !currentUpdateSceneData) return;

    console.log("SceneEditor handleObjectUpdate called for object:", object.id);
    console.log(
      "Current scene data objects:",
      currentSceneData.objects?.map((obj: SceneObject) => ({
        id: obj.id,
        x: obj.x,
        y: obj.y,
      }))
    );

    const updatedObjects = currentSceneData.objects.map((obj: SceneObject) =>
      obj.id === object.id ? object : obj
    );

    console.log(
      "Updated objects:",
      updatedObjects.map((obj: SceneObject) => ({
        id: obj.id,
        x: obj.x,
        y: obj.y,
      }))
    );

    const updatedSceneData = {
      ...currentSceneData,
      objects: updatedObjects,
    };

    currentUpdateSceneData(updatedSceneData);
    setSelectedObject(object);
  }, []);

  const handleSave = useCallback(async () => {
    try {
      await saveScene();
      showSuccess("Scene saved successfully");
    } catch (error) {
      showError("Failed to save scene");
    }
  }, [saveScene, showSuccess, showError]);

  const handleUndo = useCallback(() => {
    if (!historyService.canUndo()) {
      return;
    }
    const previousState = historyService.undo();
    if (previousState) {
      updateSceneData(previousState);
      showSuccess("Undo");
    }
  }, [updateSceneData, showSuccess]);

  const handleRedo = useCallback(() => {
    if (!historyService.canRedo()) {
      return;
    }
    const nextState = historyService.redo();
    if (nextState) {
      updateSceneData(nextState);
      showSuccess("Redo");
    }
  }, [updateSceneData, showSuccess]);

  useEffect(() => {
    const handleActiveUsers = (users: ActiveUser[]) => {
      setActiveUsers(users);
    };

    const handleUserJoined = (data: any) => {
      showSuccess(`${data.username} joined the scene`);
    };

    const handleUserLeft = (data: any) => {
      showSuccess(`${data.username} left the scene`);
    };

    const handleSceneEdit = (data: any) => {
      console.log("=== SCENE EDIT SOCKET HANDLER ===");
      console.log("Received scene edit:", data);
      console.log("Operation:", data.operation);
      console.log("Data:", data.data);
      console.log("User ID:", data.userId);

      if (data.operation === "object-move" && data.data.objectId) {
        const now = Date.now();
        const messageTime = data.timestamp || 0;
        const timeDiff = Math.abs(now - messageTime);

        if (timeDiff < 100) {
          console.log(
            "Skipping likely self-update to prevent feedback loop (time diff:",
            timeDiff,
            "ms)"
          );
          return;
        }

        console.log("Processing external object-move update");

        const updatedObject = sceneData?.objects?.find(
          (obj) => obj.id === data.data.objectId
        );
        if (updatedObject) {
          console.log(
            "Updating object from socket:",
            updatedObject.id,
            "to position:",
            data.data.x,
            data.data.y
          );
          const newObject = {
            ...updatedObject,
            x: data.data.x,
            y: data.data.y,
          };
          handleObjectUpdate(newObject);
        }
      }
      console.log("=== END SCENE EDIT SOCKET HANDLER ===");
    };

    socketService.on("active-users", handleActiveUsers);
    socketService.on("user-joined", handleUserJoined);
    socketService.on("user-left", handleUserLeft);
    socketService.on("scene-edit", handleSceneEdit);

    return () => {
      socketService.off("active-users", handleActiveUsers);
      socketService.off("user-joined", handleUserJoined);
      socketService.off("user-left", handleUserLeft);
      socketService.off("scene-edit", handleSceneEdit);
    };
  }, [sceneData, showSuccess, handleObjectUpdate]);

  useEffect(() => {
    if (sceneData) {
      historyService.pushState(sceneData);
    }
  }, [sceneData]);

  useEffect(() => {
    const handleHistoryChange = (state: any) => {
      setCanUndo(state.past.length > 0);
      setCanRedo(state.future.length > 0);
    };

    historyService.setStateChangeCallback(handleHistoryChange);
    return () => {
      historyService.setStateChangeCallback(() => {});
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) {
          handleUndo();
        }
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "y" || (e.key === "z" && e.shiftKey))
      ) {
        e.preventDefault();
        if (canRedo) {
          handleRedo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleUndo, handleRedo, handleSave, canUndo, canRedo]);

  const handleAddObject = useCallback(
    (type: "sprite" | "text" | "shape", data?: any, x?: number, y?: number) => {
      if (!sceneData) return;

      const newObject: SceneObject = {
        id: `object_${Date.now()}`,
        type,
        x: x || 100,
        y: y || 100,
        width: type === "text" ? undefined : 100,
        height: type === "text" ? undefined : 100,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        alpha: 1,
        visible: true,
        layerId: "default",
        properties: {
          text: type === "text" ? "New Text" : undefined,
          shapeType:
            type === "shape" ? data?.shapeType || "rectangle" : undefined,
          fillColor: type === "shape" ? 0x0000ff : undefined,
          strokeColor: type === "shape" ? 0x000000 : undefined,
          texture:
            type === "sprite"
              ? data?.texture ||
                "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
              : undefined,
          fontFamily: type === "text" ? "Arial" : undefined,
          fontSize: type === "text" ? 16 : undefined,
          color: type === "text" ? 0x000000 : undefined,
        },
      };

      console.log("Adding new object:", newObject.id, "to scene data");
      console.log(
        "Current scene data objects before add:",
        sceneData.objects?.map((obj) => ({ id: obj.id, x: obj.x, y: obj.y }))
      );

      const updatedSceneData = {
        ...sceneData,
        objects: [...(sceneData.objects || []), newObject],
      };

      console.log(
        "Updated scene data objects after add:",
        updatedSceneData.objects?.map((obj) => ({
          id: obj.id,
          x: obj.x,
          y: obj.y,
        }))
      );

      updateSceneData(updatedSceneData);
      showSuccess(
        `${type.charAt(0).toUpperCase() + type.slice(1)} added to scene`
      );
    },
    [sceneData, updateSceneData, showSuccess]
  );

  const handleDropObject = useCallback(
    (type: "sprite" | "text" | "shape", data: any, x: number, y: number) => {
      console.log("handleDropObject called with:", { type, data, x, y });
      handleAddObject(type, data, x, y);
    },
    [handleAddObject]
  );

  const handleDeleteObject = useCallback(() => {
    if (!selectedObject || !sceneData) return;

    const updatedSceneData = {
      ...sceneData,
      objects: (sceneData.objects || []).filter(
        (obj) => obj.id !== selectedObject.id
      ),
    };

    updateSceneData(updatedSceneData);
    setSelectedObject(null);
  }, [selectedObject, sceneData, updateSceneData]);

  if (!currentScene) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <Typography variant="h6">Loading scene...</Typography>
      </Box>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <Box
        sx={{
          display: "flex",
          height: "100vh",
          flexDirection: "column",
          width: "100vw",
          overflow: "hidden",
        }}
      >
        <Toolbar sx={{ borderBottom: 1, borderColor: "divider" }}>
          <IconButton onClick={onBackToBrowser} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {currentScene.name}
          </Typography>

          <Button
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={loading}
            variant="contained"
            sx={{ mr: 1 }}
          >
            Save
          </Button>

          <Tooltip title="Undo (Ctrl+Z)">
            <IconButton onClick={handleUndo} disabled={!canUndo}>
              <UndoIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Redo (Ctrl+Y)">
            <IconButton onClick={handleRedo} disabled={!canRedo}>
              <RedoIcon />
            </IconButton>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

          <Button
            startIcon={<AddIcon />}
            onClick={() => handleAddObject("sprite")}
            variant="outlined"
            sx={{ mr: 1 }}
          >
            Add Sprite
          </Button>

          <Button
            startIcon={<AddIcon />}
            onClick={() => handleAddObject("text")}
            variant="outlined"
            sx={{ mr: 1 }}
          >
            Add Text
          </Button>

          <Button
            startIcon={<AddIcon />}
            onClick={() => handleAddObject("shape")}
            variant="outlined"
            sx={{ mr: 1 }}
          >
            Add Shape
          </Button>

          <IconButton
            onClick={handleDeleteObject}
            disabled={!selectedObject}
            color="error"
          >
            <DeleteIcon />
          </IconButton>

          <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

          <Tooltip title={showComments ? "Show Properties" : "Show Comments"}>
            <IconButton onClick={() => setShowComments(!showComments)}>
              {showComments ? <VisibilityOffIcon /> : <VisibilityIcon />}
            </IconButton>
          </Tooltip>

          <Tooltip title={`Active Users (${activeUsers.length})`}>
            <IconButton>
              <PeopleIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>

        <Box
          sx={{
            display: "flex",
            flex: 1,
            overflow: "hidden",
            height: "calc(100vh - 64px)",
            width: "100%",
          }}
        >
          {/* Left Panel - Objects/Sprites/Animations */}
          <Box
            sx={{
              width: 300,
              borderRight: 1,
              borderColor: "divider",
              display: "flex",
              flexDirection: "column",
              height: "100%",
            }}
          >
            <Tabs
              value={activeTab}
              onChange={(_, value) => setActiveTab(value)}
              variant="fullWidth"
              sx={{ borderBottom: 1, borderColor: "divider", flexShrink: 0 }}
            >
              <Tab label="Objects" value="objects" />
              <Tab label="Sprites" value="sprites" />
              <Tab label="Animations" value="animations" />
            </Tabs>

            <Box sx={{ flex: 1, overflow: "auto", height: 0 }}>
              {activeTab === "objects" && (
                <>
                  <ObjectPanel
                    onAddObject={handleAddObject}
                    selectedObject={selectedObject}
                    onSelectObject={handleObjectSelect}
                  />
                  <Divider />
                  <LayerPanel />
                </>
              )}
              {activeTab === "sprites" && (
                <SpriteLibrary onAddObject={handleAddObject} />
              )}
              {activeTab === "animations" && (
                <AnimationPanel
                  selectedObject={selectedObject}
                  onUpdateObject={handleObjectUpdate}
                />
              )}
            </Box>
          </Box>

          {/* Center Panel - Canvas */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              height: "100%",
            }}
          >
            <Box
              sx={{
                flex: 1,
                p: 2,
                height: "100%",
                minHeight: 600,
                minWidth: 800,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <PixiCanvas
                width={800}
                height={600}
                onObjectSelect={handleObjectSelect}
                onObjectUpdate={handleObjectUpdate}
                onDropObject={handleDropObject}
              />
            </Box>
          </Box>

          {/* Right Panel - Properties or Comments */}
          <Box
            sx={{
              width: 300,
              borderLeft: 1,
              borderColor: "divider",
              display: "flex",
              flexDirection: "column",
              height: "100%",
              overflow: "hidden",
              backgroundColor: "background.paper",
              minWidth: 300,
            }}
          >
            {showComments ? (
              <>
                <Box
                  sx={{
                    p: 2,
                    borderBottom: 1,
                    borderColor: "divider",
                    flexShrink: 0,
                    backgroundColor: "background.paper",
                  }}
                >
                  <Typography variant="h6">Comments</Typography>
                </Box>
                <Box sx={{ flex: 1, overflow: "auto", height: 0 }}>
                  <CommentPanel />
                </Box>
              </>
            ) : (
              <Box
                sx={{
                  flex: 1,
                  overflow: "auto",
                  height: 0,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {selectedObject ? (
                  <PropertyPanel
                    object={selectedObject}
                    onUpdate={handleObjectUpdate}
                  />
                ) : (
                  <Box sx={{ p: 2, flex: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      Properties
                    </Typography>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                      Select an object to edit its properties
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="subtitle2" gutterBottom>
                      Scene Properties
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Objects: {sceneData?.objects?.length || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Layers: {sceneData?.layers?.length || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Animations: {sceneData?.animations?.length || 0}
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ m: 1 }}>
          {error}
        </Alert>
      )}
    </DndProvider>
  );
};

export default SceneEditor;
