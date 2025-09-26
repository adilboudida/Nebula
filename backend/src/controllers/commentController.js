const Comment = require("../models/Comment");
const Scene = require("../models/Scene");

const createComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, position, objectId } = req.body;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "viewer");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    const comment = await Comment.create({
      sceneId: id,
      userId: req.user.id,
      content,
      position,
      objectId,
    });

    const commentWithUser = await Comment.findById(comment.id);

    res.status(201).json({
      message: "Comment created successfully",
      comment: commentWithUser,
    });
  } catch (error) {
    console.error("Create comment error:", error);
    res.status(500).json({ error: "Failed to create comment" });
  }
};

const getComments = async (req, res) => {
  try {
    const { id } = req.params;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "viewer");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    const comments = await Comment.findByScene(id);

    res.json({ comments });
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(500).json({ error: "Failed to get comments" });
  }
};

const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const updates = req.body;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const hasPermission = await Scene.hasPermission(
      comment.scene_id,
      req.user.id,
      "editor",
    );
    const isOwner = comment.user_id === req.user.id;

    if (!hasPermission && !isOwner) {
      return res.status(403).json({ error: "Access denied" });
    }

    const updatedComment = await Comment.update(commentId, updates);

    res.json({
      message: "Comment updated successfully",
      comment: updatedComment,
    });
  } catch (error) {
    console.error("Update comment error:", error);
    res.status(500).json({ error: "Failed to update comment" });
  }
};

const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const hasPermission = await Scene.hasPermission(
      comment.scene_id,
      req.user.id,
      "editor",
    );
    const isOwner = comment.user_id === req.user.id;

    if (!hasPermission && !isOwner) {
      return res.status(403).json({ error: "Access denied" });
    }

    await Comment.delete(commentId);

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Delete comment error:", error);
    res.status(500).json({ error: "Failed to delete comment" });
  }
};

const markCommentAsResolved = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const hasPermission = await Scene.hasPermission(
      comment.scene_id,
      req.user.id,
      "editor",
    );
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    const updatedComment = await Comment.markAsResolved(commentId);

    res.json({
      message: "Comment marked as resolved",
      comment: updatedComment,
    });
  } catch (error) {
    console.error("Mark comment as resolved error:", error);
    res.status(500).json({ error: "Failed to mark comment as resolved" });
  }
};

module.exports = {
  createComment,
  getComments,
  updateComment,
  deleteComment,
  markCommentAsResolved,
};
