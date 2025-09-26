import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Slider,
  Chip,
} from "@mui/material";
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { SceneObject } from "../types";
import { animationService, Animation, AnimationKeyframe } from "../services/animationService";

interface AnimationPanelProps {
  selectedObject: SceneObject | null;
  onUpdateObject: (object: SceneObject) => void;
}


const AnimationPanel: React.FC<AnimationPanelProps> = ({
  selectedObject,
  onUpdateObject,
}) => {
  const [animations, setAnimations] = useState<Animation[]>([]);
  const [currentAnimation, setCurrentAnimation] = useState<Animation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [newAnimationName, setNewAnimationName] = useState("");

  useEffect(() => {
    if (selectedObject) {
      const objectAnimations = animationService.getAnimationsForObject(selectedObject.id);
      setAnimations(objectAnimations);
    } else {
      setAnimations([]);
    }
  }, [selectedObject]);

  useEffect(() => {
    const animationState = animationService.getAnimationState();
    setIsPlaying(animationState.isPlaying);
    setCurrentTime(animationState.currentTime);
    setCurrentAnimation(animationState.currentAnimation);
  }, []);

  const addAnimation = () => {
    if (!selectedObject || !newAnimationName.trim()) return;

    const newAnimation: Animation = {
      id: `anim_${Date.now()}`,
      name: newAnimationName,
      duration: 1000,
      keyframes: [
        {
          id: `key_${Date.now()}`,
          time: 0,
          properties: {
            x: selectedObject.x,
            y: selectedObject.y,
            scaleX: selectedObject.scaleX,
            scaleY: selectedObject.scaleY,
            rotation: selectedObject.rotation,
            alpha: selectedObject.alpha,
          },
        },
      ],
      loop: false,
      objectId: selectedObject.id,
    };

    animationService.addAnimation(newAnimation);
    setAnimations((prev) => [...prev, newAnimation]);
    setNewAnimationName("");
  };

  const addKeyframe = (animationId: string) => {
    if (!selectedObject) return;

    const animation = animations.find((anim) => anim.id === animationId);
    if (!animation) return;

    const newKeyframe: AnimationKeyframe = {
      id: `key_${Date.now()}`,
      time: currentTime,
      properties: {
        x: selectedObject.x,
        y: selectedObject.y,
        scaleX: selectedObject.scaleX,
        scaleY: selectedObject.scaleY,
        rotation: selectedObject.rotation,
        alpha: selectedObject.alpha,
      },
    };

    const updatedAnimation = {
      ...animation,
      keyframes: [...animation.keyframes, newKeyframe].sort(
        (a, b) => a.time - b.time
      ),
    };

    setAnimations((prev) =>
      prev.map((anim) => (anim.id === animationId ? updatedAnimation : anim))
    );
  };

  const deleteKeyframe = (animationId: string, keyframeId: string) => {
    setAnimations((prev) =>
      prev.map((anim) =>
        anim.id === animationId
          ? {
              ...anim,
              keyframes: anim.keyframes.filter((key) => key.id !== keyframeId),
            }
          : anim
      )
    );
  };

  const deleteAnimation = (animationId: string) => {
    setAnimations((prev) => prev.filter((anim) => anim.id !== animationId));
    if (currentAnimation?.id === animationId) {
      setCurrentAnimation(null);
    }
  };

  const playAnimation = (animation: Animation) => {
    animationService.playAnimation(animation.id);
    setCurrentAnimation(animation);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  const pauseAnimation = () => {
    animationService.pauseAnimation();
    setIsPlaying(false);
  };

  const stopAnimation = () => {
    animationService.stopAnimation();
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentAnimation(null);
  };

  const updateKeyframeProperty = (
    animationId: string,
    keyframeId: string,
    property: string,
    value: number
  ) => {
    setAnimations((prev) =>
      prev.map((anim) =>
        anim.id === animationId
          ? {
              ...anim,
              keyframes: anim.keyframes.map((key) =>
                key.id === keyframeId
                  ? {
                      ...key,
                      properties: {
                        ...key.properties,
                        [property]: value,
                      },
                    }
                  : key
              ),
            }
          : anim
      )
    );
  };

  if (!selectedObject) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Animations
        </Typography>
        <Typography color="text.secondary">
          Select an object to create animations
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Animations
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
          <TextField
            size="small"
            placeholder="Animation name"
            value={newAnimationName}
            onChange={(e) => setNewAnimationName(e.target.value)}
            sx={{ flexGrow: 1 }}
          />
          <Button
            size="small"
            variant="contained"
            onClick={addAnimation}
            disabled={!newAnimationName.trim()}
          >
            <AddIcon />
          </Button>
        </Box>
      </Box>

      {animations.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Animation Controls
          </Typography>
          <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
            <IconButton
              size="small"
              onClick={() =>
                currentAnimation && playAnimation(currentAnimation)
              }
              disabled={!currentAnimation}
            >
              <PlayIcon />
            </IconButton>
            <IconButton
              size="small"
              onClick={pauseAnimation}
              disabled={!isPlaying}
            >
              <PauseIcon />
            </IconButton>
            <IconButton size="small" onClick={stopAnimation}>
              <StopIcon />
            </IconButton>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="caption">Time:</Typography>
            <Slider
              size="small"
              value={currentTime}
              onChange={(_, value) => setCurrentTime(value as number)}
              min={0}
              max={currentAnimation?.duration || 1000}
              sx={{ flexGrow: 1 }}
            />
            <Typography variant="caption">{currentTime}ms</Typography>
          </Box>
        </Box>
      )}

      {animations.map((animation) => (
        <Accordion key={animation.id} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                width: "100%",
              }}
            >
              <Typography variant="subtitle2">{animation.name}</Typography>
              <Chip
                size="small"
                label={`${animation.keyframes.length} keyframes`}
                variant="outlined"
              />
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteAnimation(animation.id);
                }}
                sx={{ ml: "auto" }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => playAnimation(animation)}
                >
                  Play
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => addKeyframe(animation.id)}
                >
                  Add Keyframe
                </Button>
              </Box>
            </Box>

            {animation.keyframes.map((keyframe) => (
              <Box
                key={keyframe.id}
                sx={{
                  mb: 2,
                  p: 1,
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography variant="caption">
                    Keyframe at {keyframe.time}ms
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => deleteKeyframe(animation.id, keyframe.id)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 1,
                  }}
                >
                  {Object.entries(keyframe.properties).map(
                    ([property, value]) => (
                      <Box key={property}>
                        <Typography variant="caption" display="block">
                          {property}
                        </Typography>
                        <TextField
                          size="small"
                          type="number"
                          value={value}
                          onChange={(e) =>
                            updateKeyframeProperty(
                              animation.id,
                              keyframe.id,
                              property,
                              parseFloat(e.target.value) || 0
                            )
                          }
                          fullWidth
                        />
                      </Box>
                    )
                  )}
                </Box>
              </Box>
            ))}
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};

export default AnimationPanel;
