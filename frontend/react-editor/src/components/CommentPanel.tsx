import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Avatar,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import { Comment as CommentType } from "../types";
import { useScene } from "../contexts/SceneContext";
import { useAuth } from "../contexts/AuthContext";

const CommentPanel: React.FC = () => {
  const { comments, addComment, updateComment, deleteComment } = useScene();
  const [newComment, setNewComment] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const isCommentAuthor = (comment: CommentType) => {
    return user && comment.userId === user.id;
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setError(null);
      await addComment(newComment.trim());
      setNewComment("");
    } catch (error: any) {
      setError(error.message);
    }
  };

  const handleEditComment = (comment: CommentType) => {
    setEditingComment(comment.id);
    setEditText(comment.content);
  };

  const handleSaveEdit = async () => {
    if (!editingComment || !editText.trim()) return;

    try {
      setError(null);
      await updateComment(editingComment, { content: editText.trim() });
      setEditingComment(null);
      setEditText("");
    } catch (error: any) {
      setError(error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditText("");
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      setError(null);
      await deleteComment(commentId);
    } catch (error: any) {
      setError(error.message);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    const firstInitial =
      firstName && firstName.length > 0 ? firstName.charAt(0) : "";
    const lastInitial =
      lastName && lastName.length > 0 ? lastName.charAt(0) : "";
    return `${firstInitial}${lastInitial}`.toUpperCase() || "?";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Box
      sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}
    >
      <Typography variant="h6" gutterBottom>
        Comments ({comments.length})
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          multiline
          rows={3}
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          size="small"
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddComment}
          disabled={!newComment.trim()}
          sx={{ mt: 1 }}
        >
          Add Comment
        </Button>
      </Box>

      <Divider sx={{ my: 1 }} />

      <Box sx={{ flex: 1, overflow: "auto" }}>
        <List dense>
          {comments.map((comment) => (
            <ListItem
              key={comment.id}
              sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                mb: 1,
                backgroundColor: comment.isResolved
                  ? "action.hover"
                  : "background.paper",
              }}
            >
              <Avatar
                sx={{ mr: 2, width: 32, height: 32, fontSize: "0.75rem" }}
              >
                {getInitials(comment.first_name || "", comment.last_name || "")}
              </Avatar>

              {(() => {
                console.log(comment);
                return null;
              })()}

              <ListItemText
                primary={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {comment.first_name || "Unknown"}{" "}
                      {comment.last_name || "User"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      @{comment.username}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {comment.content}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(comment.created_at)}
                    </Typography>
                    {comment.position && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
                        Position: {Math.round(comment.position.x)},{" "}
                        {Math.round(comment.position.y)}
                      </Typography>
                    )}
                  </Box>
                }
              />

              {isCommentAuthor(comment) && (
                <ListItemSecondaryAction>
                  <IconButton
                    size="small"
                    onClick={() => handleEditComment(comment)}
                  >
                    <EditIcon />
                  </IconButton>

                  <IconButton
                    size="small"
                    onClick={() => handleDeleteComment(comment.id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              )}
            </ListItem>
          ))}

          {comments.length === 0 && (
            <ListItem>
              <ListItemText
                primary="No comments yet"
                secondary="Add comments to collaborate with your team"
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

      <Dialog
        open={!!editingComment}
        onClose={handleCancelEdit}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Comment</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelEdit}>Cancel</Button>
          <Button onClick={handleSaveEdit} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommentPanel;
