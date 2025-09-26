const db = require("../config/database");
const bcrypt = require("bcryptjs");

class User {
  static async create(userData) {
    const {
      email,
      password,
      username,
      firstName,
      lastName,
      role = "viewer",
    } = userData;

    const passwordHash = await bcrypt.hash(password, 12);

    const [user] = await db("users")
      .insert({
        email,
        password_hash: passwordHash,
        username,
        first_name: firstName,
        last_name: lastName,
        role,
      })
      .returning([
        "id",
        "email",
        "username",
        "first_name",
        "last_name",
        "role",
        "created_at",
      ]);

    return user;
  }

  static async findByEmail(email) {
    return await db("users").where({ email }).first();
  }

  static async findById(id) {
    return await db("users").where({ id }).first();
  }

  static async findByUsername(username) {
    return await db("users").where({ username }).first();
  }

  static async update(id, updates) {
    const allowedFields = [
      "username",
      "first_name",
      "last_name",
      "role",
      "is_active",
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

    const [user] = await db("users")
      .where({ id })
      .update(filteredUpdates)
      .returning([
        "id",
        "email",
        "username",
        "first_name",
        "last_name",
        "role",
        "is_active",
        "updated_at",
      ]);

    return user;
  }

  static async delete(id) {
    return await db("users").where({ id }).del();
  }

  static async validatePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async changePassword(id, newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 12);

    await db("users").where({ id }).update({
      password_hash: passwordHash,
      updated_at: db.fn.now(),
    });
  }

  static async getScenes(id) {
    return await db("scenes")
      .leftJoin("collaborators", "scenes.id", "collaborators.scene_id")
      .where(function () {
        this.where("scenes.created_by", id).orWhere(
          "collaborators.user_id",
          id,
        );
      })
      .select("scenes.*", "collaborators.permission");
  }
}

module.exports = User;
