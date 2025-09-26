const express = require("express");
const router = express.Router();
const sceneController = require("../controllers/sceneController");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const {
  validateRequest,
  validateParams,
  validateQuery,
  schemas,
} = require("../middleware/validation");

/**
 * @swagger
 * components:
 *   schemas:
 *     Scene:
 *       type: object
 *       required:
 *         - id
 *         - name
 *         - scene_data
 *         - createdBy
 *         - createdAt
 *         - updatedAt
 *         - isPublic
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Unique identifier for the scene
 *         name:
 *           type: string
 *           description: Name of the scene
 *         description:
 *           type: string
 *           description: Description of the scene
 *         scene_data:
 *           type: object
 *           description: Scene data containing objects, layers, and animations
 *         created_by:
 *           type: string
 *           format: uuid
 *           description: ID of the user who created the scene
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the scene was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the scene was last updated
 *         is_public:
 *           type: boolean
 *           description: Whether the scene is public
 *         thumbnail_url:
 *           type: string
 *           format: uri
 *           description: URL of the scene thumbnail
 *
 *     CreateSceneRequest:
 *       type: object
 *       required:
 *         - name
 *         - scene_data
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description:
 *           type: string
 *           maxLength: 500
 *         scene_data:
 *           type: object
 *         is_public:
 *           type: boolean
 *           default: false
 *
 *     UpdateSceneRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description:
 *           type: string
 *           maxLength: 500
 *         scene_data:
 *           type: object
 *         is_public:
 *           type: boolean
 *
 *     SceneVersion:
 *       type: object
 *       required:
 *         - id
 *         - versionNumber
 *         - scene_data
 *         - created_by
 *         - createdAt
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         versionNumber:
 *           type: integer
 *           minimum: 1
 *         scene_data:
 *           type: object
 *         change_description:
 *           type: string
 *         created_by:
 *           type: string
 *           format: uuid
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     Collaborator:
 *       type: object
 *       required:
 *         - userId
 *         - role
 *       properties:
 *         userId:
 *           type: string
 *           format: uuid
 *         role:
 *           type: string
 *           enum: [editor, viewer]
 *         addedAt:
 *           type: string
 *           format: date-time
 *
 *     AddCollaboratorRequest:
 *       type: object
 *       required:
 *         - userId
 *         - role
 *       properties:
 *         userId:
 *           type: string
 *           format: uuid
 *         role:
 *           type: string
 *           enum: [editor, viewer]
 *
 *     UpdateCollaboratorRequest:
 *       type: object
 *       required:
 *         - role
 *       properties:
 *         role:
 *           type: string
 *           enum: [editor, viewer]
 *
 *     PaginationQuery:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         limit:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *
 *     ScenesResponse:
 *       type: object
 *       properties:
 *         scenes:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Scene'
 *         pagination:
 *           type: object
 *           properties:
 *             page:
 *               type: integer
 *             limit:
 *               type: integer
 *             total:
 *               type: integer
 *             pages:
 *               type: integer
 */

/**
 * @swagger
 * /api/scenes:
 *   post:
 *     summary: Create a new scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSceneRequest'
 *     responses:
 *       201:
 *         description: Scene created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Scene'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/",
  authenticateToken,
  validateRequest(schemas.createScene),
  sceneController.createScene
);

/**
 * @swagger
 * /api/scenes:
 *   get:
 *     summary: Get user's scenes
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of scenes per page
 *     responses:
 *       200:
 *         description: Scenes retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ScenesResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/",
  authenticateToken,
  validateQuery(schemas.pagination),
  sceneController.getScenes
);

/**
 * @swagger
 * /api/scenes/public:
 *   get:
 *     summary: Get public scenes
 *     tags: [Scenes]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of scenes per page
 *     responses:
 *       200:
 *         description: Public scenes retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ScenesResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/public",
  optionalAuth,
  validateQuery(schemas.pagination),
  sceneController.getPublicScenes
);

/**
 * @swagger
 * /api/scenes/{id}:
 *   get:
 *     summary: Get a specific scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *     responses:
 *       200:
 *         description: Scene retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Scene'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/:id",
  authenticateToken,
  validateParams(schemas.uuid),
  sceneController.getScene
);

/**
 * @swagger
 * /api/scenes/{id}:
 *   put:
 *     summary: Update a scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSceneRequest'
 *     responses:
 *       200:
 *         description: Scene updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Scene'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put(
  "/:id",
  authenticateToken,
  validateParams(schemas.uuid),
  validateRequest(schemas.updateScene),
  sceneController.updateScene
);

/**
 * @swagger
 * /api/scenes/{id}:
 *   delete:
 *     summary: Delete a scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *     responses:
 *       204:
 *         description: Scene deleted successfully
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete(
  "/:id",
  authenticateToken,
  validateParams(schemas.uuid),
  sceneController.deleteScene
);

/**
 * @swagger
 * /api/scenes/{id}/versions:
 *   get:
 *     summary: Get version history for a scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *     responses:
 *       200:
 *         description: Version history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SceneVersion'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/:id/versions",
  authenticateToken,
  validateParams(schemas.uuid),
  sceneController.getVersions
);

/**
 * @swagger
 * /api/scenes/{id}/versions/{versionNumber}:
 *   get:
 *     summary: Get a specific version of a scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *       - in: path
 *         name: versionNumber
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Version number
 *     responses:
 *       200:
 *         description: Scene version retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SceneVersion'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene or version not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/:id/versions/:versionNumber",
  authenticateToken,
  validateParams(schemas.uuid),
  validateParams(schemas.versionNumber),
  sceneController.getVersion
);

/**
 * @swagger
 * /api/scenes/{id}/collaborators:
 *   get:
 *     summary: Get collaborators for a scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *     responses:
 *       200:
 *         description: Collaborators retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Collaborator'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/:id/collaborators",
  authenticateToken,
  validateParams(schemas.uuid),
  sceneController.getCollaborators
);

/**
 * @swagger
 * /api/scenes/{id}/collaborators:
 *   post:
 *     summary: Add a collaborator to a scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AddCollaboratorRequest'
 *     responses:
 *       201:
 *         description: Collaborator added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Collaborator'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene or user not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/:id/collaborators",
  authenticateToken,
  validateParams(schemas.uuid),
  validateRequest(schemas.addCollaborator),
  sceneController.addCollaborator
);

/**
 * @swagger
 * /api/scenes/{id}/collaborators/{userId}:
 *   put:
 *     summary: Update a collaborator's role
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCollaboratorRequest'
 *     responses:
 *       200:
 *         description: Collaborator updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Collaborator'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene or collaborator not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put(
  "/:id/collaborators/:userId",
  authenticateToken,
  validateParams(schemas.uuid),
  validateRequest(schemas.updateCollaborator),
  sceneController.updateCollaborator
);

/**
 * @swagger
 * /api/scenes/{id}/collaborators/{userId}:
 *   delete:
 *     summary: Remove a collaborator from a scene
 *     tags: [Scenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Scene ID
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID
 *     responses:
 *       204:
 *         description: Collaborator removed successfully
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Scene or collaborator not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete(
  "/:id/collaborators/:userId",
  authenticateToken,
  validateParams(schemas.uuid),
  sceneController.removeCollaborator
);

module.exports = router;
