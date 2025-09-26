const db = require("../config/database");

class Comment {
  static async create(commentData) {
    const { sceneId, userId, content, position, objectId } = commentData;

    const [comment] = await db("comments")
      .insert({
        scene_id: sceneId,
        user_id: userId,
        content,
        position: position ? JSON.stringify(position) : null,
        object_id: objectId,
      })
      .returning("*");

    return comment;
  }

  static async findByScene(sceneId) {
    return await db("comments")
      .join("users", "comments.user_id", "users.id")
      .where("comments.scene_id", sceneId)
      .select(
        "comments.*",
        "users.username",
        "users.first_name",
        "users.last_name",
      )
      .orderBy("comments.created_at", "asc");
  }

  static async findById(id) {
    return await db("comments")
      .join("users", "comments.user_id", "users.id")
      .where("comments.id", id)
      .select(
        "comments.*",
        "users.username",
        "users.first_name",
        "users.last_name",
      )
      .first();
  }

  static async update(id, updates) {
    const allowedFields = ["content", "is_resolved"];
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

    const [comment] = await db("comments")
      .where({ id })
      .update(filteredUpdates)
      .returning("*");

    return comment;
  }

  static async delete(id) {
    return await db("comments").where({ id }).del();
  }

  static async markAsResolved(id) {
    const [comment] = await db("comments")
      .where({ id })
      .update({
        is_resolved: true,
        updated_at: db.fn.now(),
      })
      .returning("*");

    return comment;
  }

  static async getUnresolvedCount(sceneId) {
    const result = await db("comments")
      .where({ scene_id: sceneId, is_resolved: false })
      .count("* as count")
      .first();

    return parseInt(result.count);
  }
}

module.exports = Comment;
