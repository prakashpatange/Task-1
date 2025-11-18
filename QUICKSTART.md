# 🚀 Quick Start Guide

Get your Code Tutorial Video Automator running in under 5 minutes!

## ⚡ One-Command Setup

```bash
node quick-start.js && npm run dev
```

That's it! The application will be available at http://localhost:3000

## 📋 What This Does

1. **Repository Analysis** - Clones and analyzes GitHub/GitLab repositories
2. **AI Tutorial Generation** - Creates step-by-step explanations using OpenAI
3. **Interactive Video Creation** - Generates animated coding tutorials
4. **Live Preview** - Real-time code highlighting and explanations

## 🎯 Try It Now

1. **Start the app**: `npm run dev`
2. **Open browser**: http://localhost:3000
3. **Enter a repository URL**:
   - `https://github.com/facebook/react`
   - `https://github.com/microsoft/vscode`
   - `https://github.com/nodejs/node`
4. **Watch the magic happen!**

## 🔧 Configuration

### Environment Variables (.env)
```bash
NODE_ENV=development
PORT=3002
OPENAI_API_KEY=your-openai-key-here  # Optional but recommended
DATABASE_URL=sqlite:./server/data/tutorial.db
```

### OpenAI Integration (Optional)
- **With API Key**: Get intelligent, contextual explanations
- **Without API Key**: Uses smart fallback responses

## 🎬 Features Showcase

### 🔍 Repository Analysis
- Automatic code structure detection
- Multi-language support (JS, Python, Java, C++, TypeScript)
- Function and class extraction
- Commit history analysis

### 🤖 AI-Powered Tutorials
- Step-by-step code walkthroughs
- Intelligent code explanations
- Key concept highlighting
- Learning-focused content

### 📹 Interactive Videos
- Live coding simulation
- Syntax highlighting
- Animated typing effects
- Multiple playback speeds
- Keyboard controls

### 🎨 Modern UI
- Glass morphism design
- Responsive layout
- Real-time progress tracking
- Professional animations

## 🛠️ Development

### Project Structure
```
├── client/          # React frontend
├── server/          # Express backend
├── database/        # Database schemas
├── docker/          # Docker configuration
└── scripts/         # Utility scripts
```

### Available Scripts
```bash
npm run dev          # Start development servers
npm run build        # Build for production
npm run test         # Run tests
npm run docker:up    # Start with Docker
npm run health       # Check server status
```

## 🔒 Security Features

- Input validation and sanitization
- Rate limiting on API endpoints
- CORS protection
- Helmet security headers
- Safe code execution environment

## 📊 Performance

- **Repository Analysis**: ~10-30 seconds
- **Tutorial Generation**: ~30-60 seconds
- **Video Creation**: ~15-30 seconds
- **Total Time**: ~1-2 minutes per tutorial

## 🐛 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Kill process on port 3000
npx kill-port 3000
npm run dev
```

**Dependencies Issues**
```bash
# Clean install
rm -rf node_modules client/node_modules
npm run install-all
```

**Database Connection**
```bash
# Reset database
rm -f server/data/tutorial.db
node setup-database.js
```

### Debug Mode
```bash
DEBUG=* npm run dev  # Verbose logging
```

## 🚀 Production Deployment

### Docker (Recommended)
```bash
docker-compose up -d
```

### Manual Deployment
```bash
npm run build
NODE_ENV=production npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

- **Issues**: Create a GitHub issue
- **Documentation**: Check the main README.md
- **Examples**: See the `/examples` directory

## 🎉 Success Metrics

A successful setup should show:
- ✅ Server running on port 3002
- ✅ Client running on port 3000
- ✅ Database connected
- ✅ API endpoints responding
- ✅ Repository analysis working
- ✅ Tutorial generation functional
- ✅ Video creation operational

## 🔮 What's Next?

After setup, explore these advanced features:
- Custom tutorial templates
- Multiple IDE themes
- Voice narration integration
- Advanced analytics
- Team collaboration features

---

**Ready to create amazing coding tutorials? Let's go! 🚀**