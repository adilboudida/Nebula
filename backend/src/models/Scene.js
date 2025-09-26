const db = require("../config/database");

class Scene {
  static async create(sceneData) {
    const {
      name,
      description,
      sceneData: sceneDataContent,
      createdBy,
      isPublic = false,
      thumbnailUrl,
    } = sceneData;

    const [scene] = await db("scenes")
      .insert({
        name,
        description,
        scene_data: sceneDataContent,
        created_by: createdBy,
        is_public: isPublic,
        thumbnail_url: thumbnailUrl,
      })
      .returning("*");

    await db("collaborators").insert({
      scene_id: scene.id,
      user_id: createdBy,
      permission: "owner",
    });

    await this.createVersion(
      scene.id,
      sceneDataContent,
      createdBy,
      "Initial version"
    );

    return scene;
  }

  static async findById(id) {
    return await db("scenes").where({ id }).first();
  }

  static async findByUser(userId) {
    return await db("scenes")
      .leftJoin("collaborators", "scenes.id", "collaborators.scene_id")
      .where(function () {
        this.where("scenes.created_by", userId).orWhere(
          "collaborators.user_id",
          userId
        );
      })
      .select("scenes.*", "collaborators.permission")
      .distinct("scenes.id");
  }

  static async findPublic() {
    return await db("scenes")
      .where({ is_public: true })
      .orderBy("created_at", "desc");
  }

  static async update(id, updates) {
    const allowedFields = [
      "name",
      "description",
      "scene_data",
      "is_public",
      "thumbnail_url",
    ];
    const filteredUpdates = {};

    Object.keys(updates).forEach((key) => {
      if (allowedFields.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    if (Object.keys(filteredUpdates).length === 0) {
      throw new Error("No valid fields to update");
    }

    filteredUpdates.updated_at = db.fn.now();

    const [scene] = await db("scenes")
      .where({ id })
      .update(filteredUpdates)
      .returning("*");

    return scene;
  }

  static async delete(id) {
    return await db("scenes").where({ id }).del();
  }

  static async createVersion(
    sceneId,
    sceneDataContent,
    created_by,
    change_description
  ) {
    const latestVersion = await db("scene_versions")
      .where({ scene_id: sceneId })
      .orderBy("version_number", "desc")
      .first();

    const versionNumber = latestVersion ? latestVersion.version_number + 1 : 1;

    const [version] = await db("scene_versions")
      .insert({
        scene_id: sceneId,
        version_number: versionNumber,
        scene_data: sceneDataContent,
        change_description,
        created_by,
      })
      .returning("*");

    return version;
  }

  static async getVersions(sceneId) {
    return await db("scene_versions")
      .where({ scene_id: sceneId })
      .orderBy("version_number", "desc");
  }

  static async getVersion(sceneId, versionNumber) {
    return await db("scene_versions")
      .where({ scene_id: sceneId, version_number: versionNumber })
      .first();
  }

  static async getCollaborators(sceneId) {
    return await db("collaborators")
      .join("users", "collaborators.user_id", "users.id")
      .where("collaborators.scene_id", sceneId)
      .select(
        "users.id",
        "users.username",
        "users.first_name",
        "users.last_name",
        "collaborators.permission"
      );
  }

  static async addCollaborator(sceneId, userId, permission) {
    const [collaborator] = await db("collaborators")
      .insert({
        scene_id: sceneId,
        user_id: userId,
        permission,
      })
      .returning("*");

    return collaborator;
  }

  static async updateCollaboratorPermission(sceneId, userId, permission) {
    const [collaborator] = await db("collaborators")
      .where({ scene_id: sceneId, user_id: userId })
      .update({ permission })
      .returning("*");

    return collaborator;
  }

  static async removeCollaborator(sceneId, userId) {
    return await db("collaborators")
      .where({ scene_id: sceneId, user_id: userId })
      .del();
  }

  static async hasPermission(sceneId, userId, requiredPermission) {
    const scene = await this.findById(sceneId);
    if (!scene) return false;

    if (scene.created_by === userId) return true;

    const collaborator = await db("collaborators")
      .where({ scene_id: sceneId, user_id: userId })
      .first();

    if (!collaborator) return false;

    const permissionLevels = { viewer: 1, editor: 2, owner: 3 };
    const requiredLevel = permissionLevels[requiredPermission];
    const userLevel = permissionLevels[collaborator.permission];

    return userLevel >= requiredLevel;
  }
}

module.exports = Scene;
