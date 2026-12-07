# Turno

**Apartment living, without the chore drama.**

**Live Demo:** [https://turno-hub.vercel.app](https://turno-hub.vercel.app/)

Turno is a full-stack shared living and chore rotation hub built with the MERN stack. It keeps roommates, students, and couples in sync with auto-rotating chores, a shared supplies restock radar, and a digital fridge notice board.

---

## Features

- **Auto-Rotating Chores (Baton-Pass Algorithm):** Mark a chore done and Turno automatically rotates responsibility to the next roommate, recalculates the next due date, and logs completion history.
- **Restock Radar:** Track shared household essentials with categories, status filters, and one-tap status cycling (*In Stock → Running Low → Need to Buy*).
- **Digital Fridge Door:** Pin color-coded shared reminders, bills, and apartment updates in one central notice board.
- **Code-Based Household Onboarding & Management:** Create an apartment or join via invite code (`TURNO-XXXX`), with owner member management and leave-apartment ownership transfer.
- **Profile Customization & Security:** Customize display name, password, and avatar colors (automatically synced to chore turn pills), backed by email OTP verification, password reset, JWT auth, NoSQL sanitization, and rate limiting.

---

## Tech Stack

### Frontend (`client/`)
- **React 19** + **Vite**
- **Tailwind CSS** (`clsx` + `tailwind-merge`)
- **React Router v7**
- **Lucide React** icons

### Backend (`server/`)
- **Node.js** + **Express 5** (ES Modules)
- **MongoDB Atlas** + **Mongoose**
- **JWT** (`jsonwebtoken`), **bcryptjs**, **Nodemailer**, **Helmet**, & **express-rate-limit**

### Deployment & Testing
- **Frontend:** Vercel (`client/`)
- **Backend:** Render (`server/`)
- **API Testing (`bruno/`):** Bruno collection for auth and endpoint testing

---

## Project Structure

```text
Turno/
├── bruno/                  # Bruno API testing collection
├── client/                 # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── assets/         # Brand logo and mockup assets
│       ├── components/
│       │   ├── auth/       # AuthModal, LoginForm, RegisterForm, ForgotPasswordForm, VerifyOtp
│       │   ├── dashboard/  # Navbar, PriorityBanner, ChoreList, RestockRadar, FridgeBoard, Modals
│       │   ├── landing/    # Navbar, Hero, Features, HowItWorks, CTA, Footer
│       │   └── ui/         # Reusable primitives (Button, Avatar, StickyNote, ScrollToTop)
│       ├── context/        # AuthContext (session & modal state)
│       ├── pages/          # LandingPage, OnboardingPage, DashboardPage
│       ├── services/       # Central API client (api.js)
│       └── utils/          # Tailwind class merger (cn.js)
└── server/                 # Express + MongoDB backend
    ├── config/             # MongoDB connection (db.js)
    ├── controllers/        # Auth, Apartment, Chore, Supply, Note controllers
    ├── middleware/         # JWT protect, NoSQL sanitize, Error & 404 handlers
    ├── models/             # Mongoose schemas (User, Apartment, Chore, Supply, Note)
    ├── routes/             # REST API route definitions
    ├── utils/              # Email sender utility (Nodemailer + dev fallback)
    └── server.js           # Express app entry point
```

---

## Getting Started

### Prerequisites
- **Node.js** v20+
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Gmail address + App Password** 

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/Turno.git
cd Turno
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `server/.env` file:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/turno?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173

# Transactional Email (Nodemailer + Gmail App Password)
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_gmail_app_password

# JWT Session Secret
JWT_SECRET=your_random_64_char_hex_secret
```

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

### 3. Configure the Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```
---

## API Reference

### Health
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server status check |

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user and send a 6-digit OTP |
| `POST` | `/api/auth/verify-otp` | Verify email with 6-digit OTP and issue JWT |
| `POST` | `/api/auth/resend-otp` | Generate and send a new 6-digit OTP |
| `POST` | `/api/auth/login` | Authenticate verified user and issue JWT |
| `POST` | `/api/auth/forgot-password` | Send a 6-digit password reset code |
| `POST` | `/api/auth/reset-password` | Verify reset code and set a new password |
| `PUT` | `/api/auth/profile` | Update display name & avatar color (JWT required) |
| `PUT` | `/api/auth/password` | Change password (JWT required) |

### Apartments (`/api/apartments`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/apartments` | Create a new apartment |
| `POST` | `/api/apartments/join` | Join an apartment using an invite code |
| `GET` | `/api/apartments/:id` | Get apartment details and members |
| `DELETE` | `/api/apartments/:id/members/:memberId` | Remove a roommate (owner only) |
| `POST` | `/api/apartments/:id/leave` | Leave an apartment (auto-transfers ownership if owner) |

### Chores (`/api/chores`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/chores` | List chores for an apartment |
| `POST` | `/api/chores` | Create a new chore with rotation order |
| `PUT` | `/api/chores/:id` | Update a chore |
| `DELETE` | `/api/chores/:id` | Delete a chore |
| `POST` | `/api/chores/:id/complete` | Complete a chore and pass the baton to the next roommate |

### Supplies (`/api/supplies`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/supplies` | List shared supplies |
| `POST` | `/api/supplies` | Add a supply item |
| `PUT` | `/api/supplies/:id` | Update supply details |
| `PATCH` | `/api/supplies/:id/restock` | Mark a supply as restocked |
| `DELETE` | `/api/supplies/:id` | Remove a supply item |

### Fridge Notes (`/api/notes`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/notes` | List pinned notes |
| `POST` | `/api/notes` | Pin a new note |
| `PUT` | `/api/notes/:id` | Edit a note |
| `DELETE` | `/api/notes/:id` | Delete a note |

---
