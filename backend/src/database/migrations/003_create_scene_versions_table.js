exports.up = function (knex) {
  return knex.schema.createTable("scene_versions", function (table) {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("scene_id")
      .references("id")
      .inTable("scenes")
      .onDelete("CASCADE");
    table.integer("version_number").notNullable();
    table.jsonb("scene_data").notNullable();
    table.string("change_description");
    table
      .uuid("created_by")
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.index(["scene_id", "version_number"]);
    table.unique(["scene_id", "version_number"]);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("scene_versions");
};
