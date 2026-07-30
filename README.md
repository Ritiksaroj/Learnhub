 # 🌟 SitnStudy - Parental Control & Safe Learning Platform

A modern Electron desktop application designed to provide a safe, curated, and interactive learning environment for children while offering robust parental controls, screen time limits, and content whitelisting.

---

## 🚀 Quick Start Guide (Setting Up on a New Computer)

Follow these simple steps after cloning the repository from GitHub:

### 1️⃣ Prerequisites
Make sure you have **Node.js** (v18 or higher) installed on your computer.
- Download Node.js from: [https://nodejs.org](https://nodejs.org)

---

### 2️⃣ Clone & Install

Open your command prompt or terminal and run:

```bash
# Step 1: Clone the repository (replace with your GitHub repository URL)
git clone <your-repository-url>

# Step 2: Navigate into the project folder
cd my-electron-app

# Step 3: Install all required project dependencies
npm install
```

---

### 3️⃣ Configure Environment Variables

Create your environment configuration file:

1. Copy `.env.example` to create a new `.env` file:
   - **Windows (Command Prompt):** `copy .env.example .env`
   - **Mac/Linux/PowerShell:** `cp .env.example .env`

2. Open `.env` and enter your Supabase URL & Public Key:
```env
SUPABASE_URL=https://your-supabase-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
PORT=3000
```

---

### 4️⃣ Launch the Application

Start the desktop app with a single command:

```bash
npm start
```

---

## 📌 Command Reference

| Command | Action |
| :--- | :--- |
| `npm install` | Installs all required Node.js packages |
| `npm start` | Launches the SitnStudy Desktop App |
| `node src/server.js` | Runs Express backend server standalone at `http://localhost:3000` |

---

## 🔑 Default Credentials & Access PIN

- **Child Learning Portal Access PIN:** `1234` (Default)
  > 💡 *Note: Parents can customize and update the 4-digit security PIN anytime inside **Parent Portal → Settings**.*

---

## 🗄️ Database Setup (Supabase)

If setting up a new Supabase project:
1. Open your [Supabase Dashboard](https://supabase.com).
2. Go to the **SQL Editor**.
3. Copy and run the SQL script provided in [`schema.sql`](schema.sql) to create the `profiles`, `parents`, and `children` tables with Row Level Security (RLS) policies.
