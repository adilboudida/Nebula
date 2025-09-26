const Joi = require("joi");

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: "Validation error",
        details: error.details.map((detail) => detail.message),
      });
    }
    next();
  };
};

const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    if (error) {
      return res.status(400).json({
        error: "Invalid parameters",
        details: error.details.map((detail) => detail.message),
      });
    }
    next();
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query);
    if (error) {
      return res.status(400).json({
        error: "Invalid query parameters",
        details: error.details.map((detail) => detail.message),
      });
    }
    next();
  };
};

const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    username: Joi.string().alphanum().min(3).max(30).required(),
    firstName: Joi.string().min(1).max(50).required(),
    lastName: Joi.string().min(1).max(50).required(),
    role: Joi.string().valid("admin", "editor", "viewer").optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  createScene: Joi.object({
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().max(500).optional(),
    scene_data: Joi.object().required(),
    is_public: Joi.boolean().optional(),
    thumbnail_url: Joi.string().uri().optional(),
  }),

  updateScene: Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    description: Joi.string().max(500).optional(),
    scene_data: Joi.object().optional(),
    is_public: Joi.boolean().optional(),
    thumbnail_url: Joi.string().uri().optional(),
    change_description: Joi.string().max(500).optional(),
  }),

  createComment: Joi.object({
    content: Joi.string().min(1).max(1000).required(),
    position: Joi.object({
      x: Joi.number().required(),
      y: Joi.number().required(),
    }).optional(),
    objectId: Joi.string().optional(),
  }),

  updateComment: Joi.object({
    content: Joi.string().min(1).max(1000).optional(),
    isResolved: Joi.boolean().optional(),
  }),

  addCollaborator: Joi.object({
    userId: Joi.string().uuid().required(),
    permission: Joi.string().valid("editor", "viewer").required(),
  }),

  updateCollaborator: Joi.object({
    permission: Joi.string().valid("editor", "viewer").required(),
  }),

  uuid: Joi.object({
    id: Joi.string().uuid().required(),
  }),

  versionNumber: Joi.object({
    versionNumber: Joi.number().integer().min(1).required(),
  }),

  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string()
      .valid("created_at", "updated_at", "name")
      .default("created_at"),
    sortOrder: Joi.string().valid("asc", "desc").default("desc"),
  }),

  updateProfile: Joi.object({
    username: Joi.string().alphanum().min(3).max(30).optional(),
    firstName: Joi.string().min(1).max(50).optional(),
    lastName: Joi.string().min(1).max(50).optional(),
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).required(),
  }),
};

module.exports = {
  validateRequest,
  validateParams,
  validateQuery,
  schemas,
};
