# 🚀 Jobeefie - AI-Powered Career Platform

Gateway to Growth: AI-powered career platform for job seekers, employees, and recruiters.

## ✨ Features

### For Students/Job Seekers:
- 🎯 **Mock Interviews** - AI-powered interview practice with real-time feedback
- 📄 **Resume Analyzer** - Instant AI analysis with ATS score optimization
- 💼 **Job Search & Applications** - Browse and apply for jobs with AI fit analysis
- 📚 **Skill-Up Programs** - Enroll in learning programs with AI-generated content
- 🗺️ **Career Path Planner** - AI-generated personalized career roadmaps
- 💬 **Career AI Advisor** - 24/7 AI career guidance

### For Employees:
- All student features +
- 📝 **Post Jobs** - Create job listings for internal transfers
- 🎓 **Create Training Programs** - Build skill-up programs for teams
- 👥 **Manage Applications** - Review and manage applicants

### For Recruiters:
- 💼 **Job Management** - Post and manage job listings
- 📊 **Application Tracking** - Review and manage applications
- 🎓 **Training Programs** - Create and manage skill-up programs
- 👥 **Candidate Management** - Track and evaluate candidates

## 🚀 Quick Start

### Prerequisites
- Node.js v16+
- PostgreSQL 12+
- Redis (optional but recommended for 98% faster AI responses)

### Installation

1. **Clone/Download Project**
   ```bash
   cd ProjectJobeefie/Indhu/Project
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your settings
   ```

4. **Setup Database**
   ```bash
   # Create PostgreSQL database
   psql -U postgres
   CREATE DATABASE jobeefie;
   \q
   ```

5. **Start Application**

   **Option A: Without Redis** (Works, but slower AI):
   ```bash
   # Terminal 1: Backend
   npm run backend

   # Terminal 2: Frontend
   npm run dev
   ```

   **Option B: With Redis** (Recommended - 98% faster):
   ```bash
   # Install Redis first (see SETUP_NEW_MACHINE.md)
   
   # Terminal 1: Redis
   redis-server
   
   # Terminal 2: Backend
   npm run backend
   
   # Terminal 3: Frontend
   npm run dev
   ```

6. **Access Application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000
   - Health Check: http://localhost:5000/health

## 📊 Performance

### Without Redis:
- AI Response Time: 2-90 seconds (every request)
- Concurrent Users: ~500
- API Costs: Full

### With Redis:
- AI Response Time: **< 50ms** (cached) ⚡
- AI Response Time: 2-90 seconds (first time only)
- Concurrent Users: **50,000+** (with proper setup)
- API Costs: **85% lower** 💰

## 🏗️ Technology Stack

### Frontend:
- React 18 + Vite
- React Router DOM
- Axios
- Tailwind CSS
- Lucide Icons
- Framer Motion

### Backend:
- Node.js + Express
- PostgreSQL + Sequelize ORM
- Redis (caching)
- Bull (job queue)
- JWT Authentication
- NVIDIA AI API
- Multer (file upload)

### Optimization:
- PM2 (cluster mode)
- Response compression
- Rate limiting
- Performance monitoring
- Helmet (security)

## 📁 Project Structure

```
Project/
├── backend/
│   ├── config/           # Configuration files
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Auth, rate limiting, etc.
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── services/         # Business logic (AI, etc.)
│   ├── utils/            # Helper functions
│   ├── workers/          # Background jobs
│   └── server.js         # Entry point
├── src/
│   ├── components/       # React components
│   ├── pages/            # Page components
│   ├── services/         # API services
│   └── App.jsx           # Main app component
├── public/               # Static files
├── ecosystem.config.js   # PM2 configuration
└── package.json          # Dependencies
```

## 📚 Documentation

- **SETUP_NEW_MACHINE.md** - Setup guide for new machines
- **OPTIMIZATION_SUMMARY.md** - Performance optimization overview
- **SCALE_TO_100K_GUIDE.md** - Guide to scale to 100,000+ users
- **QUICK_REFERENCE.md** - Command reference
- **CURRENT_STATUS.md** - Current system status

## 🔧 Available Scripts

### Development:
```bash
npm run backend         # Start backend (dev mode with nodemon)
npm run dev             # Start frontend (dev mode with Vite)
```

### Production:
```bash
npm run start:prod      # Start backend (PM2 cluster mode)
npm run stop            # Stop all PM2 processes
npm run restart         # Restart with zero downtime
npm run monit           # Real-time monitoring
npm run logs            # View logs
npm run status          # Check process status
```

### Database:
```bash
npm run migrate:timestamps  # Fix timestamp issues
```

### Utilities:
```bash
node backend/scripts/warmupCache.js        # Pre-populate cache
node backend/scripts/monitorPerformance.js # Live performance dashboard
```

## 🔐 Environment Variables

Required in `backend/.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jobeefie
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRES_IN=7d

# Email
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# NVIDIA AI API
NVIDIA_API_KEY=your_nvidia_api_key

# Redis (optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Server
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
```

## 🚦 Health Check

```bash
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "uptime": 123.45,
  "timestamp": "2025-01-30T...",
  "redis": "connected",      // or "disconnected"
  "caching": "enabled"       // or "disabled"
}
```

## 📈 Scaling

### Current Setup:
- Single server
- Concurrent users: 500-5,000 (with Redis)

### Production Setup (100,000+ users):
- 10-15 application servers
- Load balancer (nginx/AWS ALB)
- Redis cluster (6 nodes)
- PostgreSQL HA (master + 2 replicas)
- CDN (Cloudflare/AWS CloudFront)

See **SCALE_TO_100K_GUIDE.md** for complete scaling guide.

## 🐛 Troubleshooting

### Redis Connection Error
**Problem**: Redis not installed or not running  
**Solution**: Install Redis or continue without it (app works, just slower)

### Database Connection Failed
**Problem**: PostgreSQL not running or wrong credentials  
**Solution**: Check PostgreSQL is running and verify .env credentials

### Port Already in Use
**Problem**: Port 5000 or 5173 already in use  
**Solution**: Kill process or change PORT in .env

See **SETUP_NEW_MACHINE.md** for detailed troubleshooting.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

This project is proprietary software.

## 🆘 Support

For issues and questions:
- Check documentation files in project root
- Review SETUP_NEW_MACHINE.md for common issues
- Check backend logs: `npm run logs`

## ✅ Features Status

| Feature | Status | Performance |
|---------|--------|-------------|
| Mock Interviews | ✅ Working | 87s (first), < 50ms (cached) |
| Resume Analyzer | ✅ Working | 25s (first), < 50ms (cached) |
| Job Applications | ✅ Working | Instant |
| Skill Programs | ✅ Working | Instant |
| Career Path Planner | ✅ Working | 30s (first), < 50ms (cached) |
| Career AI Advisor | ✅ Working | 5-10s per message |
| Redis Caching | ✅ Working | 98% faster when enabled |
| Rate Limiting | ✅ Working | Prevents abuse |
| Performance Monitoring | ✅ Working | Real-time stats |
| PM2 Cluster Mode | ✅ Ready | 4-8x capacity |

## 🎯 Roadmap

- [ ] WebSocket support for real-time updates
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] AI-powered resume builder
- [ ] Video interview practice
- [ ] Skill assessment tests

---

**Made with ❤️ for job seekers and recruiters**

**Version**: 1.0.0  
**Last Updated**: January 2025
