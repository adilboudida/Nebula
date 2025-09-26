const db = require("../config/database");

beforeAll(async () => {
  await db.migrate.latest();
});

afterAll(async () => {
  await db.destroy();
});

beforeEach(async () => {
  await db("comments").del();
  await db("collaborators").del();
  await db("scene_versions").del();
  await db("scenes").del();
  await db("users").del();
});
