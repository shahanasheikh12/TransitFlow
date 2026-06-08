# TransitFlow 🚌💨
### Smart Bus Schedule & Driver Reward System

**TransitFlow** is a modern, web-based fleet management and driver incentive platform designed to reduce bus delays, track live transits, and improve schedule adherence. 

By combining real-time GPS tracking with a gamified **Driver Reward System**, transit operators are incentivized to maintain punctuality, while administrators gain full operational visibility into delays and route efficiency.

---

## 🔗 Live Deployments

*   **Live Web Application Demo:** [https://transit-flow-omega.vercel.app](https://transit-flow-omega.vercel.app)
*   **GitHub Repository:** [https://github.com/shahanasheikh12/TransitFlow](https://github.com/shahanasheikh12/TransitFlow)

---

## 🌟 Key Features

### 1. Secure Authentication Portals
*   **Dual Contexts:** Distinct portals for **Administrators** (Fleet Command) and **Drivers** (In-cab dashboard).
*   **Session Management:** Cookie-based session tracking with hashed password authentication (using `bcryptjs`).

### 2. Fleet Command Center (Admin Dashboard)
*   **Interactive Live Map:** Real-time bus location tracking on open street tiles (powered by **Leaflet.js**).
*   **Fleet KPIs:** Active buses count, delayed buses, and average service delays calculated in real time.
*   **Registry CRUD Modals:** Complete managers for bus routes, driver rosters, and timetable schedules.
*   **Leaderboard:** Live rankings of top drivers sorted by reward credits.

### 3. Driver Portal & Trip Simulation
*   **Scorecard:** Real-time credit balances and milestone progress indicators.
*   **Active Trip GPS Simulator:** Simulates bus crawling coordinates along the route path, pushing live positions to the Admin map.
*   **Interactive Controls:** Let testers simulate departure punctuality, minor/major traffic delays, and arrival outcomes to test the reward calculations instantly.

### 4. Automated Credit Reward Ledger
The system automatically calculates credit updates according to the following transit rules:
*   **On-time Departure:** `+10 credits` (if checked in on time).
*   **On-time Arrival:** `+20 credits` (if completed on time).
*   **All-Checkpoints on Schedule:** `+50 credits` (if no checkpoint delays exceeded 10 minutes).
*   **Delay Penalty:** `-10 credits` (if delay exceeds 10 minutes at any checkpoint).

### 5. Operational Analytics & Reports
*   Detailed driver punctuality scores.
*   Route delay/traffic efficiency analysis.
*   Audit logs showing full credit history logs.

---

## 🛠️ Technology Stack

*   **Frontend:** HTML5, CSS3, JavaScript (ES6+), Tailwind CSS, Leaflet.js
*   **Backend:** Node.js, Express.js, Express Session
*   **Database:** Supabase Cloud (PostgreSQL) with local SQLite fallback
*   **Encryption:** BcryptJS

---

## ⚙️ Local Installation & Setup

Follow these steps to run the application locally on your machine:

### 1. Clone the Repository
```bash
git clone https://github.com/shahanasheikh12/TransitFlow.git
cd TransitFlow
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Choose Database Mode

#### Option A: Local SQLite Mode (Out-of-the-box Fallback)
If you do not provide any environment variables, the system will automatically initialize and run on a local SQLite file (`database.db`). No setup is required!

#### Option B: Supabase Cloud Mode (PostgreSQL)
To run the project on your live Supabase cloud database:
1. Copy `.env.example` to `.env` in the root folder:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in your Supabase project parameters (found in project API settings):
   ```ini
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_KEY=your-anon-public-key
   ```
3. Open the **SQL Editor** in your Supabase Dashboard, click **New Query**, copy the contents of [supabase_schema.sql](supabase_schema.sql), and click **Run**. This creates all relational tables and seeds initial dummy data.

### 4. Start the Server
```bash
node server.js
```
The console will log the active database mode:
```text
--------------------------------------------------
Database Mode: 🚀 SUPABASE CLOUD POSTGRESQL ACTIVE
Connection URL: https://your-project-ref.supabase.co
--------------------------------------------------
Server is running on port 3000
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔑 Demo Login Credentials

The database is pre-seeded with the following default accounts:
*   **Administrator:** Username: `Admin` | Password: `admin123`
*   **Driver (Michael Scott):** Phone: `123-456-7890` | Password: `driver123` *(assigned to Route 42B)*
*   **Driver (Marcus J.):** Phone: `222-333-4444` | Password: `driver123`

---

## 🧪 Step-by-Step Simulation Workflow

1.  **Command Center:** Login as **Admin** and open the **Manage Drivers** tab. Note that Michael Scott has `1,250` credits.
2.  **Driver Check-in:** In another browser tab/window, login as **Driver** using phone `123-456-7890` and password `driver123`.
3.  **Start Trip:** Click **Start Active Trip** and select **Simulate On-Time Departure**. Notice you instantly earn **+10 credits**.
4.  **Live Crawl:** On the Active Trip page, the map will load and the bus marker will start moving along the checkpoints. Switch back to the **Admin tab** to see the bus marker crawling in real time on the live fleet map!
5.  **Traffic Delay:** On the Active Trip page, go to the simulation board, set traffic to **Heavy Delays (+15m)**, and click **Advance to Next Stop**. An alert will pop up notifying you of the `-10 credit` penalty. The bus turns red (delayed) on the Admin map, and a delay entry is logged.
6.  **Trip Completion:** Move the bus through the remaining stops, click **End Active Trip**, and select **Arrive On-Time**. 
7.  **Rewards Summary:** A ledger will summarize your trip credits. You will see your points change by `+20` net (+10 departure, -10 checkpoint delay, +20 arrival).
8.  The driver profile and the admin rankings will automatically update to reflect your new balance of `1,270` credits!
