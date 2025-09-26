import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Slider,
  Switch,
  FormControlLabel,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  InputLabel,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { SceneObject } from "../types";

interface PropertyPanelProps {
  object: SceneObject;
  onUpdate?: (object: SceneObject) => void;
}

const PropertyPanel: React.FC<PropertyPanelProps> = ({ object, onUpdate }) => {
  const [localObject, setLocalObject] = useState<SceneObject>(object);

  useEffect(() => {
    setLocalObject(object);
  }, [object]);

  const handlePropertyChange = (property: string, value: any) => {
    const updatedObject = {
      ...localObject,
      [property]: value,
    };
    setLocalObject(updatedObject);
    onUpdate?.(updatedObject);
  };

  const handleCustomPropertyChange = (property: string, value: any) => {
    const updatedObject = {
      ...localObject,
      properties: {
        ...localObject.properties,
        [property]: value,
      },
    };
    setLocalObject(updatedObject);
    onUpdate?.(updatedObject);
  };

  const renderTransformProperties = () => (
    <Accordion defaultExpanded>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="subtitle2">Transform</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={2}>
          <Grid size={{ xs: 6 }}>
            <TextField
              label="X"
              type="number"
              value={localObject.x}
              onChange={(e) =>
                handlePropertyChange("x", parseFloat(e.target.value) || 0)
              }
              size="small"
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <TextField
              label="Y"
              type="number"
              value={localObject.y}
              onChange={(e) =>
                handlePropertyChange("y", parseFloat(e.target.value) || 0)
              }
              size="small"
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <TextField
              label="Width"
              type="number"
              value={localObject.width || ""}
              onChange={(e) =>
                handlePropertyChange(
                  "width",
                  parseFloat(e.target.value) || undefined,
                )
              }
              size="small"
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <TextField
              label="Height"
              type="number"
              value={localObject.height || ""}
              onChange={(e) =>
                handlePropertyChange(
                  "height",
                  parseFloat(e.target.value) || undefined,
                )
              }
              size="small"
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography gutterBottom>
              Rotation: {localObject.rotation.toFixed(1)}°
            </Typography>
            <Slider
              value={localObject.rotation}
              onChange={(_, value) =>
                handlePropertyChange("rotation", value as number)
              }
              min={0}
              max={360}
              step={1}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography gutterBottom>
              Scale X: {localObject.scaleX.toFixed(2)}
            </Typography>
            <Slider
              value={localObject.scaleX}
              onChange={(_, value) =>
                handlePropertyChange("scaleX", value as number)
              }
              min={0.1}
              max={3}
              step={0.1}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography gutterBottom>
              Scale Y: {localObject.scaleY.toFixed(2)}
            </Typography>
            <Slider
              value={localObject.scaleY}
              onChange={(_, value) =>
                handlePropertyChange("scaleY", value as number)
              }
              min={0.1}
              max={3}
              step={0.1}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Typography gutterBottom>
              Alpha: {localObject.alpha.toFixed(2)}
            </Typography>
            <Slider
              value={localObject.alpha}
              onChange={(_, value) =>
                handlePropertyChange("alpha", value as number)
              }
              min={0}
              max={1}
              step={0.01}
            />
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );

  const renderVisibilityProperties = () => (
    <Accordion>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="subtitle2">Visibility</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <FormControlLabel
          control={
            <Switch
              checked={localObject.visible}
              onChange={(e) =>
                handlePropertyChange("visible", e.target.checked)
              }
            />
          }
          label="Visible"
        />
      </AccordionDetails>
    </Accordion>
  );

  const renderTextProperties = () => {
    if (localObject.type !== "text") return null;

    return (
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle2">Text Properties</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Text"
                value={localObject.properties.text || ""}
                onChange={(e) =>
                  handleCustomPropertyChange("text", e.target.value)
                }
                multiline
                rows={3}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Font Size"
                type="number"
                value={localObject.properties.fontSize || 16}
                onChange={(e) =>
                  handleCustomPropertyChange(
                    "fontSize",
                    parseInt(e.target.value) || 16,
                  )
                }
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Font Family"
                value={localObject.properties.fontFamily || "Arial"}
                onChange={(e) =>
                  handleCustomPropertyChange("fontFamily", e.target.value)
                }
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Color"
                type="color"
                value={localObject.properties.color || "#000000"}
                onChange={(e) =>
                  handleCustomPropertyChange("color", e.target.value)
                }
                size="small"
                fullWidth
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    );
  };

  const renderShapeProperties = () => {
    if (localObject.type !== "shape") return null;

    return (
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle2">Shape Properties</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Shape Type</InputLabel>
                <Select
                  value={localObject.properties.shapeType || "rectangle"}
                  onChange={(e) =>
                    handleCustomPropertyChange("shapeType", e.target.value)
                  }
                >
                  <MenuItem value="rectangle">Rectangle</MenuItem>
                  <MenuItem value="circle">Circle</MenuItem>
                  <MenuItem value="triangle">Triangle</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Fill Color"
                type="color"
                value={localObject.properties.fillColor || "#0000ff"}
                onChange={(e) =>
                  handleCustomPropertyChange("fillColor", e.target.value)
                }
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Stroke Color"
                type="color"
                value={localObject.properties.strokeColor || "#000000"}
                onChange={(e) =>
                  handleCustomPropertyChange("strokeColor", e.target.value)
                }
                size="small"
                fullWidth
              />
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    );
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Properties
      </Typography>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        {localObject.type.charAt(0).toUpperCase() + localObject.type.slice(1)}{" "}
        Object
      </Typography>

      <Divider sx={{ my: 2 }} />

      {renderTransformProperties()}
      {renderVisibilityProperties()}
      {renderTextProperties()}
      {renderShapeProperties()}
    </Box>
  );
};

export default PropertyPanel;
