import React from "react";
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
} from "@mui/icons-material";
import { SceneObject } from "../types";
import { useScene } from "../contexts/SceneContext";
import { useToast } from "../contexts/ToastContext";

interface ObjectPanelProps {
  onAddObject: (type: "sprite" | "text" | "shape") => void;
  selectedObject?: SceneObject | null;
  onSelectObject?: (object: SceneObject | null) => void;
}

const ObjectPanel: React.FC<ObjectPanelProps> = ({
  onAddObject,
  selectedObject,
  onSelectObject,
}) => {
  const { sceneData, updateSceneData } = useScene();
  const { showSuccess } = useToast();

  const handleToggleVisibility = (objectId: string) => {
    if (!sceneData || !sceneData.objects) return;

    const updatedObjects = sceneData.objects.map((obj) =>
      obj.id === objectId ? { ...obj, visible: !obj.visible } : obj
    );

    updateSceneData({
      ...sceneData,
      objects: updatedObjects,
    });

    const object = sceneData.objects.find((obj) => obj.id === objectId);
    showSuccess(
      `${object?.type || "Object"} ${object?.visible ? "hidden" : "shown"}`
    );
  };

  const handleToggleLock = (objectId: string) => {
    if (!sceneData || !sceneData.objects) return;

    const updatedObjects = sceneData.objects.map((obj) =>
      obj.id === objectId
        ? {
            ...obj,
            properties: {
              ...obj.properties,
              locked: !obj.properties.locked,
            },
          }
        : obj
    );

    updateSceneData({
      ...sceneData,
      objects: updatedObjects,
    });

    const object = sceneData.objects.find((obj) => obj.id === objectId);
    showSuccess(
      `${object?.type || "Object"} ${
        object?.properties.locked ? "unlocked" : "locked"
      }`
    );
  };

  const confirmDeleteObject = (objectId: string) => {
    const object = sceneData?.objects.find((obj) => obj.id === objectId);

    if (!sceneData || !object) return;

    const updatedObjects = sceneData.objects.filter(
      (obj) => obj.id !== object.id
    );
    updateSceneData({
      ...sceneData,
      objects: updatedObjects,
    });

    if (selectedObject?.id === object.id) {
      onSelectObject?.(null);
    }

    showSuccess("Object deleted");
  };

  const getObjectIcon = (type: string) => {
    switch (type) {
      case "sprite":
        return "🖼️";
      case "text":
        return "📝";
      case "shape":
        return "🔷";
      default:
        return "📦";
    }
  };

  const getObjectDisplayName = (object: SceneObject) => {
    switch (object.type) {
      case "text":
        return object.properties.text || "Text";
      case "sprite":
        return "Sprite";
      case "shape":
        return `${object.properties.shapeType || "Shape"}`;
      default:
        return object.type;
    }
  };

  return (
    <Box sx={{ height: "70%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h6" gutterBottom>
          Objects
        </Typography>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => onAddObject("sprite")}
            sx={{ flex: 1, minWidth: 0 }}
          >
            Sprite
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => onAddObject("text")}
            sx={{ flex: 1, minWidth: 0 }}
          >
            Text
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => onAddObject("shape")}
            sx={{ flex: 1, minWidth: 0 }}
          >
            Shape
          </Button>
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: "auto" }}>
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="subtitle2">
              Scene Objects ({sceneData?.objects?.length || 0})
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0 }}>
            <List dense>
              {sceneData?.objects?.map((object) => (
                <ListItem
                  key={object.id}
                  onClick={() => onSelectObject?.(object)}
                  sx={{
                    borderBottom: 1,
                    borderColor: "divider",
                    cursor: "pointer",
                    backgroundColor:
                      selectedObject?.id === object.id
                        ? "primary.light"
                        : "transparent",
                    "&:hover": {
                      backgroundColor:
                        selectedObject?.id === object.id
                          ? "primary.light"
                          : "action.hover",
                    },
                  }}
                >
                  <Box sx={{ mr: 1, fontSize: "1.2em" }}>
                    {getObjectIcon(object.type)}
                  </Box>

                  <ListItemText
                    primary={getObjectDisplayName(object)}
                    secondary={`${object.type} • ${Math.round(
                      object.x
                    )}, ${Math.round(object.y)}`}
                    primaryTypographyProps={{ variant: "body2" }}
                    secondaryTypographyProps={{ variant: "caption" }}
                  />

                  <ListItemSecondaryAction>
                    <IconButton
                      size="small"
                      onClick={() => handleToggleVisibility(object.id)}
                      color={object.visible ? "default" : "inherit"}
                    >
                      {object.visible ? (
                        <VisibilityIcon />
                      ) : (
                        <VisibilityOffIcon />
                      )}
                    </IconButton>

                    <IconButton
                      size="small"
                      onClick={() => handleToggleLock(object.id)}
                    >
                      {object.properties.locked ? (
                        <LockIcon />
                      ) : (
                        <LockOpenIcon />
                      )}
                    </IconButton>

                    <IconButton
                      size="small"
                      onClick={() => confirmDeleteObject(object.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}

              {(!sceneData?.objects || sceneData.objects?.length === 0) && (
                <ListItem>
                  <ListItemText
                    primary="No objects in scene"
                    secondary="Add objects using the buttons above"
                    primaryTypographyProps={{
                      variant: "body2",
                      color: "text.secondary",
                    }}
                    secondaryTypographyProps={{ variant: "caption" }}
                  />
                </ListItem>
              )}
            </List>
          </AccordionDetails>
        </Accordion>
      </Box>
    </Box>
  );
};

export default ObjectPanel;
