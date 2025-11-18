# Technical Architecture Document

## System Overview

The Code Tutorial Video Automator is a full-stack application that automatically generates interactive coding tutorials from GitHub repositories using AI-powered analysis and secure code execution.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend Layer                           │
├─────────────────────────────────────────────────────────────────┤
│  React 18 + Monaco Editor + Remotion                          │
│  ├── Repository Input Component                                │
│  ├── Tutorial Generator Component                              │
│  ├── Video Player Component                                    │
│  └── Progress Tracker Component                                │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                         API Gateway                             │
├─────────────────────────────────────────────────────────────────┤
│  Express.js + Security Middleware                              │
│  ├── Rate Limiting (express-rate-limit)                       │
│  ├── CORS Protection                                           │
│  ├── Helmet Security Headers                                   │
│  └── Input Validation & Sanitization                          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Service Layer                              │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │ Repository      │ │ Tutorial        │ │ Video           │   │
│  │ Analyzer        │ │ Generator       │ │ Generator       │   │
│  │                 │ │                 │ │                 │   │
│  │ • Git Clone     │ │ • AI Analysis   │ │ • Puppeteer     │   │
│  │ • Code Parse    │ │ • Step Creation │ │ • Frame Capture │   │
│  │ • Structure     │ │ • Explanation   │ │ • Animation     │   │
│  │   Analysis      │ │   Generation    │ │   Generation    │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Execution Layer                              │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │ Code Executor   │ │ Terminal        │ │ AI Integration  │   │
│  │                 │ │ Capture         │ │                 │   │
│  │ • Docker        │ │ • Puppeteer     │ │ • OpenAI API    │   │
│  │   Containers    │ │   Screenshots   │ │ • GPT-3.5       │   │
│  │ • Sandboxed     │ │ • Command       │ │ • Context       │   │
│  │   Execution     │ │   Simulation    │ │   Generation    │   │
│  │ • Multi-lang    │ │ • Error Demo    │ │ • Fallbacks     │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Data Layer                                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐   │
│  │ PostgreSQL      │ │ Redis Cache     │ │ File System     │   │
│  │                 │ │                 │ │                 │   │
│  │ • Repositories  │ │ • Analysis      │ │ • Video Files   │   │
│  │ • Tutorials     │ │   Cache         │ │ • Temp Storage  │   │
│  │ • Videos        │ │ • Session       │ │ • Git Repos     │   │
│  │ • Metadata      │ │   Storage       │ │ • Screenshots   │   │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

#### 1. Repository Input Component
- **Purpose**: GitHub/GitLab URL input and validation
- **Features**: 
  - URL validation (GitHub/GitLab patterns)
  - Progress tracking during analysis
  - Sample repository suggestions
  - Error handling and user feedback

#### 2. Tutorial Generator Component
- **Purpose**: Display generated tutorial content
- **Features**:
  - Step-by-step navigation
  - Code syntax highlighting (Monaco Editor)
  - Interactive code exploration
  - AI-generated explanations

#### 3. Video Player Component
- **Purpose**: Interactive tutorial playback
- **Features**:
  - Animated code typing simulation
  - Multiple playback speeds
  - Keyboard controls (space, arrows)
  - Progress indicators

#### 4. Progress Tracker Component
- **Purpose**: Visual progress indication
- **Features**:
  - Multi-step progress visualization
  - Real-time status updates
  - Clickable navigation (completed steps)
  - Responsive design

### Backend Services

#### 1. Repository Analyzer Service
```javascript
class RepositoryAnalyzer {
  async analyzeRepository(repoUrl) {
    // 1. Validate repository URL
    // 2. Clone repository (shallow clone)
    // 3. Extract code structure
    // 4. Parse functions and classes
    // 5. Analyze commit history
    // 6. Extract README and documentation
    // 7. Detect programming languages
    // 8. Cache results for performance
  }
}
```

#### 2. Tutorial Generator Service
```javascript
class TutorialGenerator {
  async generateTutorial(repositoryAnalysis) {
    // 1. Analyze code complexity
    // 2. Generate AI-powered explanations
    // 3. Create step-by-step walkthrough
    // 4. Identify key learning points
    // 5. Estimate tutorial duration
    // 6. Generate interactive highlights
  }
}
```

#### 3. Video Generator Service
```javascript
class VideoGenerator {
  async generateVideo(tutorial) {
    // 1. Create HTML template
    // 2. Apply syntax highlighting
    // 3. Generate interactive controls
    // 4. Create animation sequences
    // 5. Capture terminal output
    // 6. Compile final video assets
  }
}
```

#### 4. Code Executor Service
```javascript
class CodeExecutor {
  async executeCode(code, language) {
    // 1. Create Docker container
    // 2. Set resource limits (CPU, Memory)
    // 3. Disable network access
    // 4. Execute code safely
    // 5. Capture output/errors
    // 6. Clean up resources
  }
}
```

## Security Architecture

### 1. Input Validation
- **Repository URLs**: Regex validation for GitHub/GitLab
- **Code Content**: Sanitization before execution
- **File Paths**: Path traversal prevention
- **User Input**: XSS prevention and encoding

### 2. Code Execution Security
- **Docker Sandboxing**: Isolated container execution
- **Resource Limits**: CPU, memory, and time constraints
- **Network Isolation**: No external network access
- **File System**: Read-only access to code files

### 3. API Security
- **Rate Limiting**: Prevent API abuse
- **CORS**: Controlled cross-origin requests
- **Helmet**: Security headers (CSP, HSTS, etc.)
- **Authentication**: Ready for JWT integration

### 4. Data Security
- **Environment Variables**: Sensitive data protection
- **Database**: Parameterized queries (SQL injection prevention)
- **File Storage**: Secure temporary file handling
- **Logging**: No sensitive data in logs

## Performance Architecture

### 1. Caching Strategy
- **Repository Analysis**: Redis cache (1 hour TTL)
- **AI Responses**: Cached by repository + version
- **Static Assets**: Browser caching headers
- **Database Queries**: Optimized indexes

### 2. Optimization Techniques
- **Lazy Loading**: Progressive content loading
- **Code Splitting**: React component chunking
- **Image Optimization**: Compressed screenshots
- **Database Indexing**: Query performance optimization

### 3. Scalability Considerations
- **Horizontal Scaling**: Stateless service design
- **Load Balancing**: Multiple server instances
- **Queue System**: Background job processing
- **CDN Integration**: Static asset delivery

## Data Flow Architecture

### 1. Repository Analysis Flow
```
User Input → URL Validation → Git Clone → Code Analysis → 
Structure Extraction → Language Detection → Cache Storage → 
Response Generation
```

### 2. Tutorial Generation Flow
```
Repository Data → AI Analysis → Step Generation → 
Code Highlighting → Explanation Creation → Duration Estimation → 
Tutorial Assembly
```

### 3. Video Generation Flow
```
Tutorial Data → HTML Template → Syntax Highlighting → 
Animation Sequences → Terminal Capture → Interactive Controls → 
Video Assembly
```

## Technology Stack

### Frontend
- **React 18**: Modern UI framework with hooks
- **Monaco Editor**: VS Code editor component
- **Remotion**: Video generation framework
- **Axios**: HTTP client with interceptors
- **CSS3**: Modern styling with animations

### Backend
- **Node.js 18+**: JavaScript runtime
- **Express.js**: Web application framework
- **Puppeteer**: Browser automation
- **Simple Git**: Git operations
- **Docker API**: Container management

### AI & ML
- **OpenAI GPT-3.5**: Code explanation generation
- **Prism.js**: Syntax highlighting
- **Natural Language Processing**: Context analysis

### Database & Storage
- **PostgreSQL**: Primary database
- **Redis**: Caching and sessions
- **File System**: Temporary storage
- **SQLite**: Development fallback

### DevOps & Deployment
- **Docker**: Containerization
- **Docker Compose**: Multi-service orchestration
- **Nginx**: Reverse proxy (production)
- **PM2**: Process management (production)

## API Architecture

### REST Endpoints

#### Repository Analysis
```
POST /api/repository/analyze
{
  "repoUrl": "https://github.com/user/repo"
}
```

#### Tutorial Generation
```
POST /api/tutorial/generate
{
  "repositoryAnalysis": { ... }
}
```

#### Video Generation
```
POST /api/video/generate
{
  "tutorial": { ... }
}
```

#### Health Monitoring
```
GET /health
GET /api/status
```

## Error Handling Architecture

### 1. Frontend Error Boundaries
- React error boundaries for component failures
- User-friendly error messages
- Automatic error reporting
- Graceful degradation

### 2. Backend Error Handling
- Centralized error middleware
- Structured error logging
- HTTP status code mapping
- Client-safe error messages

### 3. Service-Level Resilience
- Retry mechanisms for transient failures
- Circuit breaker pattern for external APIs
- Fallback responses for AI services
- Timeout handling for long operations

## Monitoring & Observability

### 1. Health Checks
- Application health endpoints
- Database connectivity checks
- External service availability
- Resource utilization monitoring

### 2. Logging Strategy
- Structured JSON logging
- Request/response logging
- Error tracking and alerting
- Performance metrics collection

### 3. Metrics Collection
- API response times
- Success/failure rates
- Resource usage statistics
- User interaction analytics

## Deployment Architecture

### Development Environment
```
Local Machine → Node.js + PostgreSQL → Hot Reload
```

### Production Environment
```
Load Balancer → Multiple App Instances → Database Cluster → 
Redis Cluster → File Storage → Monitoring
```

### Container Strategy
```dockerfile
# Multi-stage build
FROM node:18-alpine AS builder
# Build application

FROM node:18-alpine AS runtime
# Production runtime
```

## Future Enhancements

### 1. Advanced Features
- Voice narration integration
- Interactive code challenges
- Multi-language UI support
- Advanced analytics dashboard

### 2. Scalability Improvements
- Microservices architecture
- Event-driven processing
- Distributed caching
- Auto-scaling capabilities

### 3. AI Enhancements
- Custom model training
- Code quality analysis
- Automated testing generation
- Performance optimization suggestions

This architecture ensures scalability, security, and maintainability while providing a robust foundation for the Code Tutorial Video Automator system.