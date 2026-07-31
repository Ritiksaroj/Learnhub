# 🌟 SitnStudy - Parental Control & Safe Learning Platform

[![Electron](https://img.shields.io/badge/Electron-43.1.1-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.2.1-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)](LICENSE)

**SitnStudy (LearnHub)** is a modern desktop application built on Electron, Node.js, and Supabase. It provides a secure, curated, and gamified educational environment for children while giving parents complete monitoring, screen time control, and content whitelisting capabilities.

---

## 📑 Table of Contents

- [✨ Key Features](#-key-features)
- [🏗️ Technology Stack & Architecture](#️-technology-stack--architecture)
- [📁 Project Directory Structure](#-project-directory-structure)
- [🚀 Quick Start Guide](#-quick-start-guide)
- [⚙️ Environment Configuration](#️-environment-configuration)
- [🔐 Default Access & Credentials](#-default-access--credentials)
- [🗄️ Database Schema & Supabase Setup](#️-database-schema--supabase-setup)
- [📌 Command Reference](#-command-reference)
- [📄 License](#-license)

---

## ✨ Key Features

### 🛡️ Parental Control & Security Dashboard
- **PIN-Protected Admin Portal**: Secure settings access requiring a 4-digit parent PIN (Default: `1234`).
- **Screen Time Management**: Set daily time limits, manage downtime windows (e.g., 8:00 PM – 7:00 AM lockout), and track screen usage.
- **Content Whitelisting & Filtering**: Approve or block specific web applications, YouTube content creators, categories, and keywords.
- **Real-Time Monitoring & Block Logs**: Track blocked site attempts and view live usage stats per child profile.

### 🎓 Gamified Child Learning Portal
- **Individual Child Profiles**: Customized kid-friendly interface with personal PINs, avatar seeds, and progress tracking.
- **Curated Educational Apps & Videos**: Pre-approved access to top learning platforms like Khan Academy Kids, PBS KIDS, Scratch Coding, and Duolingo ABC.
- **Interactive Quizzes & Tasks**: Earn stars by answering Math, Science, and Fitness challenges.
- **Star Reward Economy**: Redeem earned stars for custom parental rewards (e.g., ice cream treats, movie nights) or extra screen time.
- **In-App Messaging & Access Requests**: Kids can request additional screen time or permission for new apps directly through the portal.

### ☁️ Cloud Authentication & Local Resilience
- **Supabase Cloud Sync**: Integrated user authentication, password resets, and profile management backed by PostgreSQL Row Level Security (RLS).
- **Offline JSON Persistence**: Full desktop usability offline with automatic local session caching in `.session_data/state.json`.

---

## 🏗️ Technology Stack & Architecture

- **Desktop Framework**: [Electron v43.1](https://www.electronjs.org/) (IPC Main/Renderer process bridge, Context Isolation, Native Preload API)
- **Frontend Core**: Vanilla JavaScript (ES6+), Modern HTML5, Custom CSS Design System (CSS Variables, Flexbox/Grid, Glassmorphism, Micro-animations)
- **Backend API**: [Express v5.2](https://expressjs.com/) (CORS, Rate Limiting, View Serving)
- **Database & Auth**: [Supabase JS Client v2.110](https://supabase.com/) (Cloud Auth, Database tables with RLS)
- **Build & Native Tooling**: `@electron/rebuild`

```
┌──────────────────────────────────────────────────────────┐
│              SitnStudy Desktop Application              │
├──────────────────────────────┬───────────────────────────┤
│    Child Learning Portal     │   Parent Control Portal   │
│ (Quizzes, Videos, Star Shop) │ (Limits, Rules, Filters)  │
├──────────────────────────────┴───────────────────────────┤
│            Electron IPC & Safe Preload Bridge            │
├──────────────────────────────┬───────────────────────────┤
│    Express REST API Server   │ Supabase Cloud Database   │
│   (Local Host Port 3000)     │  & Authentication (RLS)   │
└──────────────────────────────┴───────────────────────────┘
```

---

## 📁 Project Directory Structure

```
learnhub/
├── 📄 index.html              # Main Single-Page Application (SPA) container
├── 📄 app.js                  # Main frontend UI renderer logic & state handling
├── 📄 style.css               # Comprehensive app design system & components CSS
├── 📄 main.js                 # Electron main entry point wrapper (delegates to src/main.js)
├── 📄 preload.js              # Electron preload script for safe IPC context isolation
├── 📁 auth/                   # Authentication views & Supabase auth modules
│   ├── 📄 auth.js             # Supabase client authentication logic
│   ├── 📄 supabase.js         # Supabase client initialization
│   ├── 📄 login.html          # Login view
│   ├── 📄 signup.html         # Account registration view
│   ├── 📄 forgot-password.html# Password recovery view
│   └── 📄 verify-otp.html     # OTP verification view
├── 📁 components/             # Reusable UI component modules
│   ├── 📄 loader.js           # Loading spinners & overlay states
│   ├── 📄 toast.js            # Toast notification system
│   └── 📄 validator.js       # Input validation utilities
├── 📁 src/                    # Backend & Main Process code
│   ├── 📄 main.js             # Electron main process (IPC handlers, Window management)
│   ├── 📄 server.js           # Express API server setup
│   ├── 📁 controllers/        # Express route controllers
│   ├── 📁 middleware/         # API middlewares (rate limiting, validation)
│   └── 📁 routes/             # Auth & API endpoint declarations
├── 📄 schema.sql              # Supabase PostgreSQL schema with RLS policies
├── 📄 package.json            # Dependencies and npm scripts
├── 📄 .env.example            # Environment template file
└── 📄 README.md               # Project documentation
```

---

## 🚀 Quick Start Guide

Follow these steps to set up and run SitnStudy on a new computer:

### 1️⃣ Prerequisites

Ensure you have **Node.js** (v18.0.0 or higher) and **npm** installed on your system.
- Download Node.js: [https://nodejs.org](https://nodejs.org)

### 2️⃣ Clone & Install Dependencies

```bash
# Clone the repository
git clone <repository-url>

# Navigate into the project directory
cd learnhub

# Install all npm dependencies
npm install
```

### 3️⃣ Configure Environment Variables

Create a local `.env` configuration file by copying `.env.example`:

- **Windows (Command Prompt):**
  ```cmd
  copy .env.example .env
  ```
- **macOS / Linux / PowerShell:**
  ```bash
  cp .env.example .env
  ```

Open `.env` and fill in your Supabase credentials (see [Environment Configuration](#️-environment-configuration)).

### 4️⃣ Launch the Application

Start the Electron desktop app:

```bash
npm start
```

---

## ⚙️ Environment Configuration

The application uses environment variables defined in `.env`:

| Key | Description | Example / Default |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Your Supabase project API URL | `https://your-project-ref.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anonymous API public key | `eyJhbGciOiJIUzI1NiIsInR5cCI6...` |
| `PORT` | Local Express backend server port | `3000` |

---

## 🔐 Default Access & Credentials

When initializing the app with default local state:

- **Master Parent Portal Access PIN**: `1234`
  > 💡 *Parents can customize the master PIN anytime inside **Parent Portal → Settings**.*
- **Child Profiles (Pre-configured)**:
  - **Leo** (Age 6) — PIN: `0000`
  - **Maya** (Age 10) — PIN: `1234`

---

## 🗄️ Database Schema & Supabase Setup

To set up a cloud database backend on Supabase:

1. Log into your [Supabase Dashboard](https://supabase.com).
2. Open the **SQL Editor** tab in your project.
3. Paste and run the contents of [`schema.sql`](schema.sql).

### SQL Schema Overview

The database uses PostgreSQL with Row Level Security (RLS):

- **`public.profiles`**: User role profiles linked to `auth.users(id)`.
- **`public.parents`**: Parent account records with email and full name.
- **`public.children`**: Child profile records associated with parent IDs (`parent_id`).

---

## 📌 Command Reference

| Command | Action |
| :--- | :--- |
| `npm start` | Launches the SitnStudy Electron desktop app |
| `node src/server.js` | Runs the standalone Express backend server at `http://localhost:3000` |
| `npx @electron/rebuild` | Rebuilds native Node.js modules for the installed Electron version |

---

## 📄 License

This project is licensed under the [ISC License](package.json).
