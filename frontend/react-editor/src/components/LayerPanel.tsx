import React from "react";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Button,
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
  DragIndicator as DragIndicatorIcon,
} from "@mui/icons-material";
import { useScene } from "../contexts/SceneContext";
import { useToast } from "../contexts/ToastContext";

const LayerPanel: React.FC = () => {
  const { sceneData, updateSceneData } = useScene();
  const { showSuccess, showError } = useToast();

  const handleAddLayer = () => {
    if (!sceneData || !sceneData.layers) return;

    const newLayer = {
      id: `layer_${Date.now()}`,
      name: `Layer ${sceneData.layers.length + 1}`,
      visible: true,
      locked: false,
      order: sceneData.layers.length,
    };

    updateSceneData({
      ...sceneData,
      layers: [...sceneData.layers, newLayer],
    });

    showSuccess("New layer added");
  };

  const handleDeleteLayer = (layerId: string) => {
    if (!sceneData || !sceneData.layers || layerId === "default") return;

    const layer = sceneData.layers.find((l) => l.id === layerId);
    if (!layer) return;

    const objectsInLayer = sceneData.objects.filter((obj) => obj.layerId === layerId);
    if (objectsInLayer.length > 0) {
      showError("Cannot delete layer with objects. Move objects first.");
      return;
    }

    updateSceneData({
      ...sceneData,
      layers: sceneData.layers.filter((l) => l.id !== layerId),
    });

    showSuccess(`Layer "${layer.name}" deleted`);
  };

  const handleToggleLayerVisibility = (layerId: string) => {
    if (!sceneData || !sceneData.layers) return;

    const updatedLayers = sceneData.layers.map((layer) =>
      layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
    );

    updateSceneData({
      ...sceneData,
      layers: updatedLayers,
    });

    const layer = sceneData.layers.find((l) => l.id === layerId);
    showSuccess(`Layer "${layer?.name}" ${layer?.visible ? "hidden" : "shown"}`);
  };

  const handleToggleLayerLock = (layerId: string) => {
    if (!sceneData || !sceneData.layers) return;

    const updatedLayers = sceneData.layers.map((layer) =>
      layer.id === layerId ? { ...layer, locked: !layer.locked } : layer
    );

    updateSceneData({
      ...sceneData,
      layers: updatedLayers,
    });

    const layer = sceneData.layers.find((l) => l.id === layerId);
    showSuccess(`Layer "${layer?.name}" ${layer?.locked ? "unlocked" : "locked"}`);
  };

  const getObjectsInLayer = (layerId: string) => {
    return (
      sceneData?.objects.filter((obj) => obj.layerId === layerId).length || 0
    );
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h6">Layers</Typography>
        <Button
          size="small"
          startIcon={<AddIcon />}
          onClick={handleAddLayer}
          variant="outlined"
        >
          Add Layer
        </Button>
      </Box>

      <List dense>
        {sceneData?.layers?.map((layer) => (
          <ListItem
            key={layer.id}
            sx={{
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              mb: 1,
              "&:hover": { backgroundColor: "action.hover" },
            }}
          >
            <DragIndicatorIcon sx={{ mr: 1, color: "text.secondary" }} />

            <ListItemText
              primary={layer.name}
              secondary={`${getObjectsInLayer(layer.id)} objects`}
              primaryTypographyProps={{ variant: "body2" }}
              secondaryTypographyProps={{ variant: "caption" }}
            />

            <ListItemSecondaryAction>
              <IconButton
                size="small"
                onClick={() => handleToggleLayerVisibility(layer.id)}
                color={layer.visible ? "default" : "inherit"}
              >
                {layer.visible ? <VisibilityIcon /> : <VisibilityOffIcon />}
              </IconButton>

              <IconButton
                size="small"
                onClick={() => handleToggleLayerLock(layer.id)}
                color={layer.locked ? "warning" : "default"}
              >
                {layer.locked ? <LockIcon /> : <LockOpenIcon />}
              </IconButton>

              {layer.id !== "default" && (
                <IconButton
                  size="small"
                  onClick={() => handleDeleteLayer(layer.id)}
                  color="error"
                >
                  <DeleteIcon />
                </IconButton>
              )}
            </ListItemSecondaryAction>
          </ListItem>
        ))}

        {(!sceneData?.layers || sceneData.layers?.length === 0) && (
          <ListItem>
            <ListItemText
              primary="No layers"
              secondary="Add a layer to organize your objects"
              primaryTypographyProps={{
                variant: "body2",
                color: "text.secondary",
              }}
              secondaryTypographyProps={{ variant: "caption" }}
            />
          </ListItem>
        )}
      </List>
    </Box>
  );
};

export default LayerPanel;
