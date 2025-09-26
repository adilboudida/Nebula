import React, { useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from "@mui/material";
import {
  Add as AddIcon,
} from "@mui/icons-material";
import { useDrag } from "react-dnd";

interface SpriteLibraryProps {
  onAddObject: (type: "sprite" | "text" | "shape", data?: any) => void;
}

interface SpriteItem {
  id: string;
  name: string;
  type: "sprite" | "text" | "shape";
  thumbnail: string;
  data?: any;
}

const SpriteLibrary: React.FC<SpriteLibraryProps> = ({ onAddObject }) => {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [spriteName, setSpriteName] = useState("");

  const defaultSprites: SpriteItem[] = [
    {
      id: "text-1",
      name: "Text",
      type: "text",
      thumbnail:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjVGNUY1Ii8+Cjx0ZXh0IHg9IjMyIiB5PSIzOCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjMzMzIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5UZXh0PC90ZXh0Pgo8L3N2Zz4K",
    },
    {
      id: "rectangle-1",
      name: "Rectangle",
      type: "shape",
      thumbnail:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjVGNUY1Ii8+CjxyZWN0IHg9IjEwIiB5PSIxMCIgd2lkdGg9IjQ0IiBoZWlnaHQ9IjQ0IiBmaWxsPSIjNjM2NkYxIiBzdHJva2U9IiM0ZjQ2ZTUiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K",
      data: { shapeType: "rectangle" },
    },
    {
      id: "circle-1",
      name: "Circle",
      type: "shape",
      thumbnail:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjVGNUY1Ii8+CjxjaXJjbGUgY3g9IjMyIiBjeT0iMzIiIHI9IjIyIiBmaWxsPSIjNjM2NkYxIiBzdHJva2U9IiM0ZjQ2ZTUiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K",
      data: { shapeType: "circle" },
    },
  ];


const DraggableSprite: React.FC<{ sprite: SpriteItem; onAddObject: (type: "sprite" | "text" | "shape", data?: any) => void }> = ({ sprite, onAddObject }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'sprite',
    item: sprite,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <Card
      ref={drag as any}
      sx={{
        cursor: isDragging ? "grabbing" : "grab",
        opacity: isDragging ? 0.5 : 1,
        "&:hover": {
          boxShadow: 2,
        },
      }}
      onClick={() => onAddObject(sprite.type, sprite.data)}
    >
      <CardMedia
        component="img"
        height="60"
        image={sprite.thumbnail}
        alt={sprite.name}
        sx={{ objectFit: "contain", p: 1 }}
      />
      <CardContent sx={{ p: 1, "&:last-child": { pb: 1 } }}>
        <Typography variant="caption" align="center" display="block">
          {sprite.name}
        </Typography>
      </CardContent>
    </Card>
  );
};

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setUploadedFile(file);
      setSpriteName(file.name.split(".")[0]);
    }
  };

  const handleUploadConfirm = () => {
    if (uploadedFile && spriteName) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        onAddObject("sprite", {
          texture: dataUrl,
          name: spriteName,
        });
        setUploadDialogOpen(false);
        setUploadedFile(null);
        setSpriteName("");
      };
      reader.readAsDataURL(uploadedFile);
    }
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
        <Typography variant="h6">Sprite Library</Typography>
        <IconButton
          size="small"
          onClick={() => setUploadDialogOpen(true)}
          sx={{ color: "primary.main" }}
        >
          <AddIcon />
        </IconButton>
      </Box>

      <Grid container spacing={1}>
        {defaultSprites.map((sprite) => (
          <Grid size={{ xs: 6 }} key={sprite.id}>
            <DraggableSprite sprite={sprite} onAddObject={onAddObject} />
          </Grid>
        ))}
      </Grid>

      <Dialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Upload Sprite</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={{ marginBottom: 16 }}
            />
            {uploadedFile && (
              <TextField
                fullWidth
                label="Sprite Name"
                value={spriteName}
                onChange={(e) => setSpriteName(e.target.value)}
                sx={{ mt: 2 }}
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleUploadConfirm}
            variant="contained"
            disabled={!uploadedFile || !spriteName}
          >
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SpriteLibrary;
