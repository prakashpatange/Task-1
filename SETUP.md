# Quick Setup Guide
## Code Tutorial Video Automator

### Prerequisites
- Node.js 18+ installed
- PostgreSQL 15+ installed
- Redis 7+ installed (optional)
- OpenAI API key

### Quick Start

1. **Install Dependencies**
```bash
npm run install-all
```

2. **Environment Setup**
```bash
cp .env.example .env
# Edit .env with your OpenAI API key and database credentials
```

3. **Database Setup**
```bash
# Create database
createdb tutorial_automator

# Run schema
psql -d tutorial_automator -f database/schema.sql
```

4. **Start Development**
```bash
npm run dev
```

5. **Access Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Docker Setup (Alternative)

1. **Start with Docker**
```bash
docker-compose up -d
```

2. **Access Application**
- Application: http://localhost:5000

### Generate Sample Tutorials

```bash
# Start the server first
npm run dev

# In another terminal, generate samples
node scripts/generate-samples.js
```

### Project Structure
```
├── client/          # React frontend
├── server/          # Node.js backend
├── database/        # PostgreSQL schema
├── docker/          # Docker configuration
├── scripts/         # Utility scripts
└── samples/         # Generated sample tutorials
```

### Key Features Implemented
✅ Repository analysis (GitHub/GitLab)
✅ AI-powered tutorial generation
✅ Video creation with Puppeteer
✅ Monaco Editor integration
✅ Multi-language support
✅ Docker containerization
✅ PostgreSQL database
✅ Security measures
✅ Sample generation script

### Testing the System

1. **Use Sample Repositories**:
   - https://github.com/microsoft/calculator
   - https://github.com/facebook/create-react-app
   - https://github.com/python/cpython

2. **Expected Flow**:
   - Enter repository URL
   - System analyzes code structure
   - AI generates tutorial content
   - Video frames are captured
   - Tutorial is ready for viewing

### Troubleshooting

**Common Issues:**
- Ensure OpenAI API key is set in .env
- Check database connection
- Verify all dependencies are installed
- Make sure ports 3000 and 5000 are available

**Performance:**
- First-time repository analysis may take 2-3 minutes
- Video generation depends on tutorial complexity
- Large repositories are limited to first 5 files for demo

This system demonstrates all required features for the Code Tutorial Video Automator assignment.