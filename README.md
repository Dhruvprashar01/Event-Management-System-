# 🎪 Evento AI – Smart Event Management Platform

A full-stack AI-powered event management system with a modern glassmorphism UI, JWT authentication, role-based dashboards, and an integrated AI Voice Assistant.

![Evento AI](https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=400&fit=crop)

## ✨ Features

### 🔐 Authentication
- JWT-based authentication
- Role-based access (Admin / User)
- Password hashing with bcrypt
- Protected routes

### 🎪 Event Management
- Create, edit, delete events
- 10+ event categories
- Image upload support
- Event capacity tracking
- RSVP / Registration system
- QR code ticket generation
- Event bookmarking
- Search & filter events
- Pagination

### 👤 User Dashboard
- Upcoming registered events
- Past events history
- AI-powered recommendations
- Bookmarked events
- QR ticket viewer

### 🛡️ Admin Dashboard
- Analytics with charts (Recharts)
- User management (activate/deactivate)
- Event management (feature/delete)
- Broadcast notifications
- Revenue overview
- Registration statistics

### 🤖 AI Assistant
- Floating widget available on all pages
- Full-page AI assistant view
- OpenAI GPT integration (with smart fallback)
- Web Speech API (Speech-to-Text)
- Browser SpeechSynthesis (Text-to-Speech)
- Chat history persistence
- Quick command suggestions
- Voice activation button

### 🎨 UI/UX
- Glassmorphism design
- Dark mode (default)
- Fully responsive
- Framer Motion animations
- Toast notifications
- Loading skeletons
- Countdown timers

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Setup

```bash
# Navigate to project
cd "AI ASSISTANT"

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment

**Server** (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/evento_ai
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
OPENAI_API_KEY=your_openai_api_key_here   # Optional
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Database

```bash
cd server
npm run seed
```

This creates:
- Admin: `admin@evento.ai` / `Admin@123`
- User: `john@example.com` / `User@123`
- 12 sample events across all categories

### 4. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

Open: http://localhost:5173

---

## 🐳 Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d --build

# Stop
docker-compose down
```

Services:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- MongoDB: localhost:27017

---

## 📁 Project Structure

```
AI ASSISTANT/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ai/
│   │   │   │   └── AIAssistantWidget.jsx   # Floating AI widget
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Footer.jsx
│   │   │   └── ui/
│   │   │       ├── EventCard.jsx
│   │   │       ├── CountdownTimer.jsx
│   │   │       ├── SkeletonCard.jsx
│   │   │       ├── StatsCard.jsx
│   │   │       └── LoadingScreen.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ThemeContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── EventsPage.jsx
│   │   │   ├── EventDetailPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── AIAssistantPage.jsx
│   │   │   ├── AboutPage.jsx
│   │   │   ├── ContactPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/
│   │   │   └── api.js                      # Axios instance
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
│
├── server/                     # Node.js + Express Backend
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── event.controller.js
│   │   │   ├── registration.controller.js
│   │   │   ├── ai.controller.js
│   │   │   ├── admin.controller.js
│   │   │   ├── notification.controller.js
│   │   │   └── user.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   └── upload.middleware.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Event.js
│   │   │   ├── Registration.js
│   │   │   ├── Notification.js
│   │   │   └── ChatHistory.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── event.routes.js
│   │   │   ├── registration.routes.js
│   │   │   ├── ai.routes.js
│   │   │   ├── admin.routes.js
│   │   │   ├── notification.routes.js
│   │   │   └── user.routes.js
│   │   ├── utils/
│   │   │   └── seeder.js
│   │   └── index.js
│   ├── uploads/                # Uploaded images
│   ├── .env
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | Get all events (with filters) |
| GET | `/api/events/featured` | Get featured events |
| GET | `/api/events/categories` | Get categories |
| GET | `/api/events/:id` | Get single event |
| POST | `/api/events` | Create event (Admin) |
| PUT | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |
| POST | `/api/events/:id/bookmark` | Toggle bookmark |

### Registrations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/registrations/:eventId` | Register for event |
| DELETE | `/api/registrations/:eventId` | Cancel registration |
| GET | `/api/registrations/my` | Get my registrations |
| GET | `/api/registrations/ticket/:ticketId` | Get ticket |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/chat` | Chat with AI |
| GET | `/api/ai/recommendations` | Get AI recommendations |
| GET | `/api/ai/history` | Get chat history |
| DELETE | `/api/ai/history` | Clear chat history |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/analytics` | Dashboard analytics |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/:id/toggle` | Toggle user status |
| GET | `/api/admin/events` | All events |
| PATCH | `/api/admin/events/:id/feature` | Feature event |
| POST | `/api/admin/notifications/broadcast` | Broadcast notification |

---

## 🤖 AI Assistant

The AI assistant works in two modes:

1. **With OpenAI API key**: Full GPT-3.5-turbo powered responses
2. **Without API key**: Smart rule-based fallback responses (still very functional)

### Voice Commands (Chrome only)
- "Show me free events"
- "Find tech events"
- "How do I register?"
- "Recommend events for me"
- "Show upcoming events"

---

## 🔒 Security Features

- JWT authentication with expiry
- Password hashing (bcrypt, 12 rounds)
- Rate limiting (200 req/15min)
- Helmet.js security headers
- CORS configuration
- Input validation
- Role-based access control

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 4, Tailwind CSS 3 |
| Animations | Framer Motion |
| Charts | Recharts |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| AI | OpenAI API (GPT-3.5) |
| Voice | Web Speech API |
| QR Code | qrcode npm package |
| File Upload | Multer |
| Security | Helmet, express-rate-limit |
| Container | Docker, docker-compose |

---

## 📝 License

MIT License - feel free to use this project for learning and development.

---

Built with ❤️ using React, Node.js, MongoDB, and OpenAI
