const request = require("supertest");
const { app } = require("../server");
const db = require("../config/database");
const User = require("../models/User");
const Scene = require("../models/Scene");

describe("Scenes", () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    await db("users").del();
    await db("scenes").del();
    await db("scene_versions").del();
    await db("collaborators").del();

    const user = await User.create({
      email: "test@example.com",
      password: "password123",
      username: "testuser",
      firstName: "Test",
      lastName: "User",
    });

    userId = user.id;

    const loginResponse = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "password123",
    });

    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    await db.destroy();
  });

  describe("POST /api/scenes", () => {
    it("should create a new scene", async () => {
      const sceneData = {
        name: "Test Scene",
        description: "A test scene",
        sceneData: {
          objects: [],
          layers: [
            {
              id: "default",
              name: "Default Layer",
              visible: true,
              locked: false,
              order: 0,
            },
          ],
          animations: [],
          metadata: { width: 800, height: 600, backgroundColor: "#ffffff" },
        },
        isPublic: false,
      };

      const response = await request(app)
        .post("/api/scenes")
        .set("Authorization", `Bearer ${authToken}`)
        .send(sceneData)
        .expect(201);

      expect(response.body.message).toBe("Scene created successfully");
      expect(response.body.scene.name).toBe("Test Scene");
      expect(response.body.scene.created_by).toBe(userId);
    });

    it("should require authentication", async () => {
      const response = await request(app)
        .post("/api/scenes")
        .send({ name: "Test Scene" })
        .expect(401);

      expect(response.body.error).toBe("Access token required");
    });

    it("should validate required fields", async () => {
      const response = await request(app)
        .post("/api/scenes")
        .set("Authorization", `Bearer ${authToken}`)
        .send({})
        .expect(400);

      expect(response.body.error).toBe("Validation error");
    });
  });

  describe("GET /api/scenes", () => {
    beforeEach(async () => {
      await Scene.create({
        name: "Test Scene 1",
        description: "First test scene",
        sceneData: { objects: [], layers: [], animations: [], metadata: {} },
        createdBy: userId,
        isPublic: false,
      });

      await Scene.create({
        name: "Test Scene 2",
        description: "Second test scene",
        sceneData: { objects: [], layers: [], animations: [], metadata: {} },
        createdBy: userId,
        isPublic: true,
      });
    });

    it("should get user scenes", async () => {
      const response = await request(app)
        .get("/api/scenes")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.scenes).toHaveLength(2);
      expect(response.body.pagination).toBeDefined();
    });

    it("should require authentication", async () => {
      const response = await request(app).get("/api/scenes").expect(401);

      expect(response.body.error).toBe("Access token required");
    });
  });

  describe("GET /api/scenes/:id", () => {
    let sceneId;

    beforeEach(async () => {
      const scene = await Scene.create({
        name: "Test Scene",
        description: "A test scene",
        sceneData: { objects: [], layers: [], animations: [], metadata: {} },
        createdBy: userId,
        isPublic: false,
      });
      sceneId = scene.id;
    });

    it("should get scene details", async () => {
      const response = await request(app)
        .get(`/api/scenes/${sceneId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.scene.id).toBe(sceneId);
      expect(response.body.scene.name).toBe("Test Scene");
      expect(response.body.collaborators).toBeDefined();
      expect(response.body.comments).toBeDefined();
    });

    it("should return 404 for non-existent scene", async () => {
      const response = await request(app)
        .get("/api/scenes/non-existent-id")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error).toBe("Scene not found");
    });
  });

  describe("PUT /api/scenes/:id", () => {
    let sceneId;

    beforeEach(async () => {
      const scene = await Scene.create({
        name: "Test Scene",
        description: "A test scene",
        sceneData: { objects: [], layers: [], animations: [], metadata: {} },
        createdBy: userId,
        isPublic: false,
      });
      sceneId = scene.id;
    });

    it("should update scene", async () => {
      const updates = {
        name: "Updated Scene Name",
        description: "Updated description",
      };

      const response = await request(app)
        .put(`/api/scenes/${sceneId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send(updates)
        .expect(200);

      expect(response.body.message).toBe("Scene updated successfully");
      expect(response.body.scene.name).toBe("Updated Scene Name");
    });

    it("should deny access to non-owners", async () => {
      const otherUser = await User.create({
        email: "other@example.com",
        password: "password123",
        username: "otheruser",
        firstName: "Other",
        lastName: "User",
      });

      const otherUserLogin = await request(app).post("/api/auth/login").send({
        email: "other@example.com",
        password: "password123",
      });

      const response = await request(app)
        .put(`/api/scenes/${sceneId}`)
        .set("Authorization", `Bearer ${otherUserLogin.body.token}`)
        .send({ name: "Hacked Scene" })
        .expect(403);

      expect(response.body.error).toBe("Access denied");
    });
  });

  describe("DELETE /api/scenes/:id", () => {
    let sceneId;

    beforeEach(async () => {
      const scene = await Scene.create({
        name: "Test Scene",
        description: "A test scene",
        sceneData: { objects: [], layers: [], animations: [], metadata: {} },
        createdBy: userId,
        isPublic: false,
      });
      sceneId = scene.id;
    });

    it("should delete scene", async () => {
      const response = await request(app)
        .delete(`/api/scenes/${sceneId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.message).toBe("Scene deleted successfully");

      const getResponse = await request(app)
        .get(`/api/scenes/${sceneId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);
    });

    it("should deny access to non-owners", async () => {
      const otherUser = await User.create({
        email: "other@example.com",
        password: "password123",
        username: "otheruser",
        firstName: "Other",
        lastName: "User",
      });

      const otherUserLogin = await request(app).post("/api/auth/login").send({
        email: "other@example.com",
        password: "password123",
      });

      const response = await request(app)
        .delete(`/api/scenes/${sceneId}`)
        .set("Authorization", `Bearer ${otherUserLogin.body.token}`)
        .expect(403);

      expect(response.body.error).toBe("Access denied");
    });
  });
});
