exports.up = function (knex) {
  return knex.schema.createTable("scenes", function (table) {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name").notNullable();
    table.text("description");
    table.jsonb("scene_data").notNullable();
    table
      .uuid("created_by")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
    table.boolean("is_public").defaultTo(false);
    table.string("thumbnail_url");
    table.index(["created_by"]);
    table.index(["is_public"]);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("scenes");
};
