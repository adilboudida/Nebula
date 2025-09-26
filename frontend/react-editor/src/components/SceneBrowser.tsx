import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Menu,
  MenuItem,
  Chip,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  Add as AddIcon,
  Logout as LogoutIcon,
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";
import { Scene } from "../types";
import { sceneApi } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useScene } from "../contexts/SceneContext";
import { useToast } from "../contexts/ToastContext";
import ConfirmationModal from "./ConfirmationModal";

interface SceneBrowserProps {
  onOpenScene: () => void;
}

const SceneBrowser: React.FC<SceneBrowserProps> = ({ onOpenScene }) => {
  const { user, logout } = useAuth();
  const { setCurrentScene } = useScene();
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newSceneName, setNewSceneName] = useState("");
  const [newSceneDescription, setNewSceneDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { showSuccess, showError } = useToast();

  const loadScenes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await sceneApi.getScenes();
      setScenes(response.data.scenes);
    } catch (error: any) {
      showError(error.response?.data?.error || "Failed to load scenes");
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadScenes();
  }, [loadScenes]);

  const handleCreateScene = async () => {
    if (!newSceneName.trim()) return;

    try {
      setCreating(true);

      const defaultSceneData = {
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

      const response = await sceneApi.createScene({
        name: newSceneName.trim(),
        description: newSceneDescription.trim() || undefined,
        scene_data: defaultSceneData,
        is_public: false,
      });

      setScenes((prev) => [response.data.scene, ...prev]);
      setCreateDialogOpen(false);
      setNewSceneName("");
      setNewSceneDescription("");
      showSuccess("Scene created successfully!");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Failed to create scene";
      showError(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleOpenScene = (scene: Scene) => {
    setCurrentScene(scene);
    onOpenScene();
  };

  const handleDeleteScene = async () => {
    if (!selectedScene) return;

    try {
      setDeleting(true);
      await sceneApi.deleteScene(selectedScene.id);
      setScenes((prev) => prev.filter((s) => s.id !== selectedScene.id));
      setDeleteModalOpen(false);
      setMenuAnchor(null);
      setSelectedScene(null);
      showSuccess(`Scene "${selectedScene.name}" deleted successfully!`);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Failed to delete scene";
      showError(errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteClick = () => {
    setDeleteModalOpen(true);
    setMenuAnchor(null);
  };

  const handleTogglePublic = async (scene: Scene) => {
    try {
      const response = await sceneApi.updateScene(scene.id, {
        is_public: !scene.is_public,
      });

      setScenes((prev) =>
        prev.map((s) => (s.id === scene.id ? response.data.scene : s))
      );
      setMenuAnchor(null);
      setSelectedScene(null);
      showSuccess(
        `Scene "${scene.name}" is now ${
          !scene.is_public ? "public" : "private"
        }`
      );
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error || "Failed to update scene";
      showError(errorMessage);
    }
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    scene: Scene
  ) => {
    setMenuAnchor(event.currentTarget);
    setSelectedScene(scene);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedScene(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          backgroundColor: "white",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, color: "text.primary", fontWeight: 600 }}
          >
            Nebula Forge
          </Typography>
          <Typography variant="body2" sx={{ mr: 2, color: "text.secondary" }}>
            Welcome, {user?.firstName}!
          </Typography>
          <IconButton onClick={logout} sx={{ color: "text.primary" }}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h4" component="h1">
            My Scenes
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateDialogOpen(true)}
          >
            Create Scene
          </Button>
        </Box>

        {/* {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )} */}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {scenes.map((scene) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={scene.id}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <CardMedia
                    component="div"
                    onClick={() => handleOpenScene(scene)}
                    sx={{
                      height: 200,
                      backgroundColor: "grey.200",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "grey.300",
                        transition: "background-color 0.2s ease",
                      },
                    }}
                  >
                    {scene.thumbnail_url ? (
                      <img
                        src={scene.thumbnail_url}
                        alt={scene.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <Typography variant="h6" color="text.secondary">
                        {scene.name}
                      </Typography>
                    )}
                  </CardMedia>

                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 1,
                      }}
                    >
                      <Typography
                        variant="h6"
                        component="h2"
                        noWrap
                        onClick={() => handleOpenScene(scene)}
                        sx={{
                          cursor: "pointer",
                          "&:hover": {
                            color: "primary.main",
                            transition: "color 0.2s ease",
                          },
                        }}
                      >
                        {scene.name}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, scene)}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    {scene.description && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        {scene.description}
                      </Typography>
                    )}

                    <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                      <Chip
                        label={scene.is_public ? "Public" : "Private"}
                        size="small"
                        color={scene.is_public ? "success" : "default"}
                        icon={
                          scene.is_public ? (
                            <VisibilityIcon />
                          ) : (
                            <VisibilityOffIcon />
                          )
                        }
                      />
                    </Box>

                    <Typography variant="caption" color="text.secondary">
                      Created {formatDate(scene.created_at)}
                    </Typography>
                  </CardContent>

                  <CardActions>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => handleOpenScene(scene)}
                      fullWidth
                    >
                      Open Scene
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}

            {scenes.length === 0 && !loading && (
              <Grid size={{ xs: 12 }}>
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No scenes yet
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Create your first scene to get started
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setCreateDialogOpen(true)}
                  >
                    Create Scene
                  </Button>
                </Box>
              </Grid>
            )}
          </Grid>
        )}
      </Box>

      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create New Scene</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Scene Name"
            fullWidth
            variant="outlined"
            value={newSceneName}
            onChange={(e) => setNewSceneName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description (optional)"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={newSceneDescription}
            onChange={(e) => setNewSceneDescription(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ padding: "10px 30px 30px 30px" }}>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleCreateScene}
            variant="contained"
            disabled={!newSceneName.trim() || creating}
          >
            {creating ? <CircularProgress size={20} /> : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            borderRadius: 2,
            minWidth: 180,
          },
        }}
      >
        <MenuItem
          onClick={() => selectedScene && handleTogglePublic(selectedScene)}
          sx={{ py: 1.5 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            {selectedScene?.is_public ? (
              <VisibilityOffIcon fontSize="small" />
            ) : (
              <VisibilityIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText
            primary={selectedScene?.is_public ? "Make Private" : "Make Public"}
          />
        </MenuItem>
        <MenuItem
          onClick={handleDeleteClick}
          sx={{
            color: "error.main",
            py: 1.5,
            "&:hover": {
              backgroundColor: "error.light",
              color: "error.contrastText",
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Delete" />
        </MenuItem>
      </Menu>

      <ConfirmationModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteScene}
        title="Delete Scene"
        message={`Are you sure you want to delete "${selectedScene?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor="error"
        loading={deleting}
      />
    </Box>
  );
};

export default SceneBrowser;
