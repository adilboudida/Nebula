# Nebula Forge - Real-time Collaborative Visual Editor

Nebula Forge is a production-ready, real-time collaborative visual editor built with modern web technologies. It features a React-based scene editor with PixiJS canvas and an Angular-based scene viewer with version history and commenting system.

## 🚀 Features

### Core Features

- **Real-time Collaboration**: Live cursor tracking and scene editing with WebSocket synchronization
- **Scene Editor (React)**: PixiJS-powered canvas with drag/drop sprites, text, shapes, and layers
- **Scene Viewer (Angular)**: Browse scenes, view version history, and replay animations
- **Version Control**: Complete scene versioning with diff visualization
- **Commenting System**: Frame and object-level comments with resolution tracking
- **Role-based Access Control**: Admin, editor, and viewer permissions
- **JWT Authentication**: Secure user authentication and authorization

### Technical Features

- **Conflict Resolution**: Intelligent handling of concurrent edits
- **Offline Support**: Local caching with sync capabilities
- **RESTful API**: Comprehensive API with Swagger documentation
- **WebSocket Integration**: Real-time communication with Socket.IO
- **Docker Support**: Full containerization with Docker Compose
- **CI/CD Ready**: Production-ready deployment configuration

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Editor  │    │ Angular Viewer  │    │   Nginx Proxy   │
│   (Port 3000)   │    │   (Port 4200)   │    │    (Port 80)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Node.js API    │
                    │  (Port 3001)    │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   (Port 5432)   │
                    └─────────────────┘
```

## 🛠️ Tech Stack

### Backend

- **Node.js 22** with Express.js
- **PostgreSQL 17** database with Knex.js ORM
- **Socket.IO** for real-time communication
- **JWT** for authentication
- **Swagger** for API documentation
- **Jest** for testing

### Frontend

- **React 19** with TypeScript for scene editor
- **Angular 20** with TypeScript for scene viewer
- **PixiJS** for 2D canvas rendering
- **Material-UI** for React components
- **Angular Material** for Angular components
- **Socket.IO Client** for real-time features

### DevOps

- **Docker** and **Docker Compose**
- **Nginx 1.27** reverse proxy with security headers
- **PostgreSQL 17** containerized database
- **Health checks** and auto-restart policies
- **Production-ready** configurations with security optimizations

## 📋 Prerequisites

- Node.js 22+ (LTS)
- Docker and Docker Compose
- Git

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd nebula-forge
   ```

2. **Start all services**

   ```bash
   docker-compose up -d
   ```

3. **Access the applications**
   - React Editor: http://localhost:3000
   - Angular Viewer: http://localhost:4200
   - API Documentation: http://localhost:3001/api-docs

### Option 2: Local Development

1. **Start PostgreSQL**

   ```bash
   docker run -d --name nebula-postgres \
     -e POSTGRES_DB=nebula_forge \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=password \
     -p 5432:5432 postgres:17-alpine
   ```

2. **Setup Backend**

   ```bash
   cd backend
   cp env.example .env
   npm install
   npm run migrate
   npm run dev
   ```

3. **Setup React Editor**

   ```bash
   cd frontend/react-editor
   cp env.example .env
   npm install
   npm start
   ```

4. **Setup Angular Viewer**
   ```bash
   cd frontend/angular-viewer
   npm install
   npm start
   ```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)

```env
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nebula_forge
DB_USER=postgres
DB_PASSWORD=password
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000,http://localhost:4200
```

#### React Editor (.env)

```env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_SOCKET_URL=http://localhost:3001
```

## 📚 API Documentation

The API is fully documented with Swagger and available at `/api-docs` when the backend is running.

### Key Endpoints

#### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

#### Scenes

- `GET /api/scenes` - Get user's scenes
- `POST /api/scenes` - Create new scene
- `GET /api/scenes/:id` - Get scene details
- `PUT /api/scenes/:id` - Update scene
- `DELETE /api/scenes/:id` - Delete scene
- `GET /api/scenes/:id/versions` - Get scene versions
- `GET /api/scenes/:id/versions/:versionNumber` - Get specific version

#### Comments

- `GET /api/comments/:sceneId` - Get scene comments
- `POST /api/comments/:sceneId` - Add comment
- `PUT /api/comments/:commentId` - Update comment
- `DELETE /api/comments/:commentId` - Delete comment

### WebSocket Events

#### Client to Server

- `join-scene` - Join a scene for collaboration
- `leave-scene` - Leave current scene
- `cursor-move` - Send cursor position
- `scene-edit` - Send scene edit operation

#### Server to Client

- `scene-joined` - Confirmation of joining scene
- `user-joined` - Another user joined the scene
- `user-left` - User left the scene
- `active-users` - List of active users in scene
- `cursor-move` - Cursor position from another user
- `scene-edit` - Scene edit from another user

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Tests

```bash
# React Editor
cd frontend/react-editor
npm test

# Angular Viewer
cd frontend/angular-viewer
npm test
```

## 🚀 Deployment

### Production Deployment

1. **Setup environment variables**

   ```bash
   cp env.prod.example .env.prod
   # Edit .env.prod with your production values
   ```

2. **Build and deploy with Docker**

   ```bash
   docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d
   ```

3. **SSL Configuration** (Optional)
   - Place SSL certificates in `./ssl/` directory
   - Uncomment HTTPS server block in `nginx.prod.conf`
   - Update SSL certificate paths

4. **Health Checks**
   - Backend: `http://localhost:3001/health`
   - All services include health checks and auto-restart

### Environment-specific Configurations

- **Development**: Uses local file storage and development database
- **Production**: Uses persistent volumes and production database settings
- **Testing**: Uses in-memory database and mock services

## 🔒 Security Features

- **JWT Authentication** with configurable expiration
- **Password Hashing** using bcrypt
- **CORS Protection** with configurable origins
- **Rate Limiting** to prevent abuse
- **Input Validation** using Joi schemas
- **SQL Injection Protection** via parameterized queries
- **XSS Protection** via Content Security Policy

## 🎨 Scene Editor Features

### Canvas Operations

- **Drag & Drop**: Move objects around the canvas
- **Multi-select**: Select and manipulate multiple objects
- **Layers**: Organize objects in layers with visibility controls
- **Zoom & Pan**: Navigate large scenes
- **Grid Snapping**: Align objects to grid

### Object Types

- **Sprites**: Image-based objects with texture support
- **Text**: Rich text objects with font customization
- **Shapes**: Geometric shapes (rectangles, circles, triangles)
- **Containers**: Group objects together

### Animation System

- **Keyframe Animation**: Position, scale, rotation, and alpha
- **Timeline Editor**: Visual timeline for animation editing
- **Easing Functions**: Smooth animation transitions
- **Animation Playback**: Play, pause, and scrub animations

## 👥 Collaboration Features

### Real-time Features

- **Live Cursors**: See other users' cursors in real-time
- **Live Editing**: See edits as they happen
- **User Presence**: See who's currently in the scene
- **Conflict Resolution**: Automatic handling of concurrent edits

### Commenting System

- **Frame Comments**: Comments attached to specific positions
- **Object Comments**: Comments attached to specific objects
- **Threaded Discussions**: Reply to comments
- **Resolution Tracking**: Mark comments as resolved

## 📊 Version Control

### Version Management

- **Automatic Versioning**: Every save creates a new version
- **Version History**: Browse all versions of a scene
- **Diff Visualization**: See what changed between versions
- **Version Restoration**: Restore to any previous version

### Change Tracking

- **Change Descriptions**: Add descriptions to significant changes
- **Author Tracking**: See who made each change
- **Timestamp Tracking**: When each change was made

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Ensure PostgreSQL is running
   - Check database credentials in .env file
   - Run migrations: `npm run migrate`

2. **WebSocket Connection Issues**
   - Check CORS settings
   - Ensure Socket.IO client/server versions match
   - Check firewall settings

3. **Build Issues**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Ensure all environment variables are set

### Logs and Debugging

- **Backend Logs**: Check console output or Docker logs
- **Frontend Logs**: Check browser developer tools
- **Database Logs**: Check PostgreSQL logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the API documentation
- Review the troubleshooting section

## 🗺️ Roadmap

### Planned Features

- [ ] WebRTC voice chat integration
- [ ] Custom shader support in PixiJS
- [ ] Advanced animation timeline
- [ ] Plugin system for custom objects
- [ ] Mobile app support
- [ ] Advanced collaboration features
- [ ] Performance optimizations
- [ ] Advanced security features

---

**Nebula Forge** - Building the future of collaborative visual editing.
