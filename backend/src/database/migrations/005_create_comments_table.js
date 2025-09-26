exports.up = function (knex) {
  return knex.schema.createTable("comments", function (table) {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("scene_id")
      .references("id")
      .inTable("scenes")
      .onDelete("CASCADE");
    table.uuid("user_id").references("id").inTable("users").onDelete("CASCADE");
    table.text("content").notNullable();
    table.jsonb("position").nullable();
    table.string("object_id").nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
    table.boolean("is_resolved").defaultTo(false);
    table.index(["scene_id"]);
    table.index(["user_id"]);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("comments");
};
