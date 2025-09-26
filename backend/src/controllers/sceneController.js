const Scene = require("../models/Scene");
const Comment = require("../models/Comment");

const createScene = async (req, res) => {
  try {
    const { name, description, scene_data, is_public, thumbnail_url } =
      req.body;

    const scene = await Scene.create({
      name,
      description,
      sceneData: scene_data,
      createdBy: req.user.id,
      is_public,
      thumbnail_url,
    });

    res.status(201).json({
      message: "Scene created successfully",
      scene,
    });
  } catch (error) {
    console.error("Create scene error:", error);
    res.status(500).json({ error: "Failed to create scene" });
  }
};

const getScenes = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = "created_at",
      sortOrder = "desc",
    } = req.query;
    const offset = (page - 1) * limit;

    const scenes = await Scene.findByUser(req.user.id);
    const total = scenes.length;
    const paginatedScenes = scenes.slice(offset, offset + parseInt(limit));

    res.json({
      scenes: paginatedScenes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get scenes error:", error);
    res.status(500).json({ error: "Failed to get scenes" });
  }
};

const getPublicScenes = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const scenes = await Scene.findPublic();
    const total = scenes.length;
    const paginatedScenes = scenes.slice(offset, offset + parseInt(limit));

    res.json({
      scenes: paginatedScenes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get public scenes error:", error);
    res.status(500).json({ error: "Failed to get public scenes" });
  }
};

const getScene = async (req, res) => {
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

    const collaborators = await Scene.getCollaborators(id);
    const comments = await Comment.findByScene(id);
    const unresolvedComments = await Comment.getUnresolvedCount(id);

    res.json({
      scene,
      collaborators,
      comments,
      unresolvedComments,
    });
  } catch (error) {
    console.error("Get scene error:", error);
    res.status(500).json({ error: "Failed to get scene" });
  }
};

const updateScene = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "editor");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    const updatedScene = await Scene.update(id, updates);

    if (updates.scene_data) {
      await Scene.createVersion(
        id,
        updates.scene_data,
        req.user.id,
        updates.change_description || "Scene updated"
      );
    }

    res.json({
      message: "Scene updated successfully",
      scene: updatedScene,
    });
  } catch (error) {
    console.error("Update scene error:", error);
    res.status(500).json({ error: "Failed to update scene" });
  }
};

const deleteScene = async (req, res) => {
  try {
    const { id } = req.params;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "owner");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    await Scene.delete(id);

    res.json({ message: "Scene deleted successfully" });
  } catch (error) {
    console.error("Delete scene error:", error);
    res.status(500).json({ error: "Failed to delete scene" });
  }
};

const getVersions = async (req, res) => {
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

    const versions = await Scene.getVersions(id);

    res.json({ versions });
  } catch (error) {
    console.error("Get versions error:", error);
    res.status(500).json({ error: "Failed to get versions" });
  }
};

const getVersion = async (req, res) => {
  try {
    const { id, versionNumber } = req.params;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "viewer");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    const version = await Scene.getVersion(id, parseInt(versionNumber));
    if (!version) {
      return res.status(404).json({ error: "Version not found" });
    }

    res.json({ version });
  } catch (error) {
    console.error("Get version error:", error);
    res.status(500).json({ error: "Failed to get version" });
  }
};

const getCollaborators = async (req, res) => {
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

    const collaborators = await Scene.getCollaborators(id);

    res.json({ collaborators });
  } catch (error) {
    console.error("Get collaborators error:", error);
    res.status(500).json({ error: "Failed to get collaborators" });
  }
};

const addCollaborator = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, permission } = req.body;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "owner");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    const collaborator = await Scene.addCollaborator(id, userId, permission);

    res.status(201).json({
      message: "Collaborator added successfully",
      collaborator,
    });
  } catch (error) {
    console.error("Add collaborator error:", error);
    res.status(500).json({ error: "Failed to add collaborator" });
  }
};

const updateCollaborator = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const { permission } = req.body;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "owner");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    const collaborator = await Scene.updateCollaboratorPermission(
      id,
      userId,
      permission
    );

    res.json({
      message: "Collaborator updated successfully",
      collaborator,
    });
  } catch (error) {
    console.error("Update collaborator error:", error);
    res.status(500).json({ error: "Failed to update collaborator" });
  }
};

const removeCollaborator = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const scene = await Scene.findById(id);
    if (!scene) {
      return res.status(404).json({ error: "Scene not found" });
    }

    const hasPermission = await Scene.hasPermission(id, req.user.id, "owner");
    if (!hasPermission) {
      return res.status(403).json({ error: "Access denied" });
    }

    await Scene.removeCollaborator(id, userId);

    res.json({ message: "Collaborator removed successfully" });
  } catch (error) {
    console.error("Remove collaborator error:", error);
    res.status(500).json({ error: "Failed to remove collaborator" });
  }
};

module.exports = {
  createScene,
  getScenes,
  getPublicScenes,
  getScene,
  updateScene,
  deleteScene,
  getVersions,
  getVersion,
  getCollaborators,
  addCollaborator,
  updateCollaborator,
  removeCollaborator,
};
