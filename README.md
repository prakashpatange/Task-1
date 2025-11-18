# Code Tutorial Video Automator

An automated system that creates coding tutorial videos from code repositories, featuring step-by-step explanations, syntax highlighting, and visual demonstrations.

## 🚀 Features

### Core Features
- **Repository Analysis**: GitHub/GitLab integration with commit history parsing
- **AI-Powered Tutorial Generation**: Automated step-by-step code walkthroughs
- **Video Production**: Code editor simulation with syntax highlighting
- **Multi-Language Support**: JavaScript, Python, Java, C++, TypeScript, and more
- **Interactive Preview**: Monaco Editor integration for code display

### Bonus Features
- **Live Coding Simulation**: Animated typing effects
- **Multiple IDE Themes**: Dark/light theme support
- **Progress Tracking**: Real-time generation progress
- **Secure Code Execution**: Sandboxed environment for code demonstration

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │    │  Express Server │    │   PostgreSQL    │
│                 │    │                 │    │    Database     │
│ - Monaco Editor │◄──►│ - Repository    │◄──►│                 │
│ - Video Player  │    │   Analyzer      │    │ - Tutorials     │
│ - Progress UI   │    │ - AI Generator  │    │ - Videos        │
└─────────────────┘    │ - Video Creator │    │ - Repositories  │
                       └─────────────────┘    └─────────────────┘
                                │
                       ┌─────────────────┐
                       │   External APIs │
                       │                 │
                       │ - OpenAI GPT    │
                       │ - GitHub API    │
                       │ - Puppeteer     │
                       └─────────────────┘
```

## 🛠️ Technology Stack

### Frontend
- **React 18**: Modern UI framework
- **Monaco Editor**: VS Code editor component
- **Remotion**: Video generation framework
- **Axios**: HTTP client

### Backend
- **Node.js**: Runtime environment
- **Express**: Web framework
- **Puppeteer**: Browser automation
- **Simple Git**: Git operations
- **OpenAI API**: AI-powered explanations

### Database
- **PostgreSQL**: Primary database
- **Redis**: Caching and job queue

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-service orchestration

## 📦 Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Local Development

1. **Clone the repository**
```bash
git clone <repository-url>
cd code-tutorial-automator
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Set up database**
```bash
# Create PostgreSQL database
createdb tutorial_automator

# Run schema
psql -d tutorial_automator -f database/schema.sql
```

5. **Start development servers**
```bash
npm run dev
```

### Docker Deployment

1. **Build and start services**
```bash
docker-compose up -d
```

2. **Access the application**
- Frontend: http://localhost:5000
- API: http://localhost:5000/api

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key for AI explanations | Required |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `REDIS_URL` | Redis connection string | Optional |
| `GITHUB_TOKEN` | GitHub API token for private repos | Optional |
| `PORT` | Server port | 5000 |

### Security Settings

- **Code Execution**: Sandboxed environment with timeout limits
- **Rate Limiting**: API request throttling
- **Input Validation**: Repository URL validation
- **CORS**: Configurable allowed origins

## 📖 API Documentation

### Repository Analysis
```http
POST /api/repository/analyze
Content-Type: application/json

{
  "repoUrl": "https://github.com/username/repository"
}
```

### Tutorial Generation
```http
POST /api/tutorial/generate
Content-Type: application/json

{
  "repositoryAnalysis": { ... }
}
```

### Video Generation
```http
POST /api/video/generate
Content-Type: application/json

{
  "tutorial": { ... }
}
```

## 🎯 Usage

1. **Enter Repository URL**: Provide GitHub/GitLab repository URL
2. **Repository Analysis**: System analyzes code structure and commits
3. **Tutorial Generation**: AI creates step-by-step explanations
4. **Video Creation**: Automated video generation with syntax highlighting
5. **Download/View**: Access generated tutorial video

## 🔒 Security Measures

### Code Execution Safety
- **Sandboxed Environment**: Isolated Docker containers
- **Timeout Limits**: Prevent infinite loops
- **Resource Limits**: Memory and CPU constraints
- **Input Sanitization**: Malicious code detection

### API Security
- **Rate Limiting**: Prevent abuse
- **Input Validation**: Repository URL verification
- **CORS Configuration**: Restricted origins
- **Error Handling**: No sensitive data exposure

## 🧪 Testing

### Sample Repositories
The system includes pre-configured sample repositories for testing:

1. **React** - JavaScript/TypeScript frontend framework
2. **VS Code** - TypeScript editor application
3. **Node.js** - JavaScript runtime with C++ components

### Test Commands
```bash
# Run backend tests
npm test

# Run frontend tests
cd client && npm test

# Integration tests
npm run test:integration
```

## 📊 Performance

### Optimization Features
- **Caching**: Redis-based repository analysis caching
- **Lazy Loading**: Progressive content loading
- **Compression**: Video frame optimization
- **Database Indexing**: Optimized queries

### Scalability
- **Horizontal Scaling**: Multiple server instances
- **Queue System**: Background job processing
- **CDN Support**: Static asset delivery
- **Database Sharding**: Large dataset handling

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review sample implementations

## 🔮 Future Enhancements

- **Voice Narration**: Text-to-speech integration
- **Interactive Quizzes**: Code comprehension tests
- **Multi-Language UI**: Internationalization support
- **Advanced Analytics**: Tutorial engagement metrics
- **Mobile App**: React Native companion app