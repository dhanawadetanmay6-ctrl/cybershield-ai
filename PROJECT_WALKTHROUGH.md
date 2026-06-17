# CyberShield AI — Complete Project Walkthrough

## Project Overview

**CyberShield AI** is an AI-powered cybersecurity threat detection platform built with Node.js, Express.js, and vanilla JavaScript. It analyzes suspicious messages (SMS, email, WhatsApp, chat) and URLs to detect phishing, scams, social engineering, and other cyber threats.

**Tech Stack:**
- **Backend:** Node.js + Express.js
- **Frontend:** Vanilla HTML/CSS/JS (no frameworks)
- **Data Storage:** JSON file (`scans.json`)
- **Charts:** Chart.js
- **Security:** Helmet, CORS, Rate Limiting, Compression

---

## Module 1: Dashboard

### Purpose
The Dashboard is the central command center. It shows real-time statistics about all scans, visualizes threat patterns, displays recent analysis results, and highlights high-risk alerts. It's the first thing users see after entering from the landing page.

### Why We Created It
Users need a single place to understand their security posture at a glance. Without a dashboard, they'd have to run individual scans and manually track results. The dashboard aggregates everything into actionable insights.

### How It Works Internally

**Backend (`dashboardController.js`):**
1. Reads `scans.json` from disk every time the endpoint is hit (no caching)
2. Calculates 4 key metrics: total scans, threats detected, safe messages, critical alerts
3. Generates 7-day activity data by grouping scans by date
4. Builds threat distribution by counting occurrences of each threat type
5. Returns the last 10 scans sorted by timestamp

**Frontend (`main.js` + `index.html`):**
1. Calls `GET /api/v1/dashboard` on page load
2. Animates counters for each stat card (ease-out cubic easing over 800ms)
3. Renders doughnut chart for threat distribution
4. Renders line chart for scan activity
5. Populates "Recent Analysis" table with last 5 scans
6. Populates "High Risk Alerts" with scans having risk score >= 60
7. Shows "Latest Scan Result" card if scans exist

### Files Involved
- `backend/src/api/v1/controllers/dashboardController.js` — Data aggregation logic
- `backend/src/api/v1/routes/dashboard.js` — Route definition
- `frontend/index.html` — Dashboard layout (stats grid, charts, panels)
- `frontend/src/js/main.js` — `loadDashboardData()`, chart rendering, panel updates
- `frontend/src/css/main.css` — Dashboard card styles, chart containers

### API Used
```
GET /api/v1/dashboard
```

### Example Response
```json
{
  "status": "success",
  "data": {
    "period": "7d",
    "generatedAt": "2026-06-17T09:54:22.513Z",
    "stats": {
      "totalScans": 20,
      "threatsDetected": 10,
      "safeMessages": 6,
      "criticalAlerts": 4,
      "threatRate": 63
    },
    "activity": [
      { "date": "2026-06-11", "scans": 0, "threats": 0 },
      { "date": "2026-06-12", "scans": 0, "threats": 0 },
      ...
    ],
    "distribution": [
      { "name": "Phishing", "value": 5, "color": "#ef4444" },
      { "name": "Safe", "value": 6, "color": "#22c55e" }
    ],
    "recentScans": [...]
  }
}
```

### Data Flow
1. User opens dashboard → Frontend calls `GET /api/v1/dashboard`
2. Backend reads `scans.json` → Calculates stats → Returns JSON
3. Frontend receives JSON → Animates counters → Renders charts → Populates tables

### Step-by-Step User Flow
1. User clicks "Enter Dashboard" from landing page
2. Dashboard page loads and immediately fetches data
3. Stats cards count up from 0 to actual values with animation
4. Charts render with smooth transitions
5. Recent analysis table shows last 5 scans with time, type, score, severity
6. High risk alerts panel shows any scans with score >= 60
7. If there are scans, "Latest Scan Result" card appears at the bottom

---

## Module 2: Threat Analyzer

### Purpose
Analyzes text messages (SMS, email, WhatsApp, chat) to detect phishing, scams, social engineering, and other threats. Returns a risk score (0-100), threat type, severity level, indicators, and recommendations.

### Why We Created It
Most cyber attacks start with a message — phishing emails, scam SMS, fake WhatsApp alerts. Users need a way to paste any message and get an instant AI-powered threat assessment before they click links or share information.

### How It Works Internally

**Backend (`analyze.js`):**
1. Receives POST request with `{ type, content, sender }`
2. Runs the message through a multi-factor analysis engine:
   - **Urgency detection:** Looks for words like "urgent", "immediately", "now", "hurry" (+10 points each)
   - **Credential harvesting:** Detects requests for passwords, OTPs, PINs, CVVs (+25 points each)
   - **Suspicious URLs:** Finds HTTP links, URL shorteners, obfuscated domains (+15 points each)
   - **Brand impersonation:** Detects mentions of banks, PayPal, Apple, Google, Amazon (+8 points each)
   - **Fear tactics:** Looks for words like "suspended", "hacked", "compromised", "locked" (+12 points each)
   - **Financial lures:** Detects money, prize, lottery, reward language (+10 points each)
3. Risk score is capped at 100
4. Determines severity: Low (0-39), Medium (40-59), High (60-79), Critical (80-100)
5. Determines threat type based on dominant indicators
6. Generates human-readable explanation and recommendations
7. Saves result to `scans.json` with unique ID and timestamp
8. Returns the complete analysis result

**Frontend (`main.js` + `index.html`):**
1. User selects message type (SMS/Email/WhatsApp/Chat) via toggle buttons
2. User pastes message content and optional sender
3. On submit, shows loading spinner on button
4. Sends POST request to `/api/v1/analyze`
5. Receives result → Displays animated risk ring with score
6. Shows threat badge, severity label, assessment text
7. Lists all detected indicators with evidence
8. Shows actionable recommendations

### Files Involved
- `backend/src/api/v1/routes/analyze.js` — Analysis engine + route handler
- `frontend/index.html` — Analyzer form + result card layout
- `frontend/src/js/main.js` — `initAnalyzer()`, `displayAnalyzerResult()`
- `frontend/src/css/main.css` — Risk ring styles, result card styling

### API Used
```
POST /api/v1/analyze
Content-Type: application/json

{
  "type": "email",
  "content": "URGENT: Your bank account compromised. Click here: http://evil-bank.tk/login",
  "sender": "security@evil-bank.tk"
}
```

### Example Response
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "timestamp": "2026-06-17T10:00:00.000Z",
    "inputType": "email",
    "inputContent": "URGENT: Your bank account compromised...",
    "result": {
      "riskScore": 65,
      "threatType": "Social Engineering",
      "severity": "High",
      "explanation": "This message uses urgency tactics and requests credential verification through a suspicious domain.",
      "indicators": [
        { "type": "urgency", "description": "Creates false time pressure", "evidence": "Contains urgency word: 'urgent'" },
        { "type": "suspicious_url", "description": "Contains suspicious URL", "evidence": "Suspicious URL pattern: 'http://'" }
      ],
      "recommendations": [
        "Do not click any links in this message",
        "Verify directly with your bank using official channels",
        "Report this as phishing to your email provider"
      ]
    }
  }
}
```

### Data Flow
1. User fills form → Frontend sends POST to `/api/v1/analyze`
2. Backend analyzes message → Saves to `scans.json` → Returns result
3. Frontend displays result card with animated risk ring
4. Dashboard stats update on next load (new scan included)

### Step-by-Step User Flow
1. User clicks "Threat Analyzer" in sidebar or "Analyze Message" quick action
2. Selects message type (SMS/Email/WhatsApp/Chat)
3. Pastes suspicious message into textarea
4. Optionally enters sender information
5. Clicks "Analyze Message" button
6. Button shows loading spinner while analyzing
7. Result card appears with:
   - Animated risk ring showing score (0-100)
   - Threat badge (Safe/Suspicious/Phishing/Scam/etc.)
   - Severity label (Low/Medium/High/Critical)
   - AI-generated threat assessment paragraph
   - List of detected indicators with evidence
   - Actionable recommendations

---

## Module 3: URL Scanner

### Purpose
Analyzes URLs to detect phishing pages, malicious domains, brand impersonation, and suspicious redirects. Returns a risk score, domain breakdown, and threat indicators.

### Why We Created It
Malicious URLs are the primary delivery mechanism for phishing and malware. Users need to check a link before clicking it. The URL scanner inspects domain structure, TLD reputation, brand impersonation, and known malicious patterns.

### How It Works Internally

**Backend (`url.js`):**
1. Receives POST request with `{ url }`
2. Normalizes URL (adds https:// if missing)
3. Parses URL to extract hostname, TLD, protocol, subdomains
4. Checks TLD against suspicious list (`.tk`, `.ml`, `.xyz`, `.top`, etc.)
5. Checks if hostname is an IP address (very suspicious)
6. Detects brand impersonation by checking if hostname contains brand names but isn't the official domain
7. Checks for phishing keywords in path (`/login`, `/verify`, `/confirm`, `/secure`)
8. Detects excessive subdomains (`sub1.sub2.sub3.domain.com`)
9. Checks for HTTP instead of HTTPS
10. Calculates risk score from all factors
11. Saves result to `scans.json`
12. Returns domain info + threat analysis

**Frontend:**
1. User enters URL in input field
2. Clicks "Scan URL" button
3. Loading spinner appears
4. Result card shows:
   - Risk ring with score
   - Domain, TLD, subdomain count, protocol
   - Detected threats list
   - Recommendations

### Files Involved
- `backend/src/api/v1/routes/url.js` — URL parsing + threat detection engine
- `frontend/index.html` — URL input form + result card
- `frontend/src/js/main.js` — `initURLScanner()`, `displayURLResult()`

### API Used
```
POST /api/v1/url/analyze
Content-Type: application/json

{
  "url": "http://bank-login.tk/verify"
}
```

### Example Response
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "timestamp": "2026-06-17T10:05:00.000Z",
    "inputType": "url",
    "inputContent": "http://bank-login.tk/verify",
    "result": {
      "riskScore": 85,
      "threatType": "Phishing",
      "severity": "Critical",
      "urlInfo": {
        "domain": "bank-login.tk",
        "tld": "tk",
        "subdomainCount": 0,
        "protocol": "http"
      },
      "indicators": [
        { "type": "suspicious_tld", "description": "Uses suspicious TLD: .tk", "evidence": "Domain ends with .tk" },
        { "type": "impersonation", "description": "Impersonates bank brand", "evidence": "Contains 'bank' in domain" },
        { "type": "no_https", "description": "Uses unencrypted HTTP", "evidence": "Protocol is http://" }
      ],
      "recommendations": [
        "Do not visit this URL",
        "Report to your IT security team",
        "Check official bank website directly"
      ]
    }
  }
}
```

### Data Flow
1. User enters URL → Frontend sends POST to `/api/v1/url/analyze`
2. Backend parses URL → Runs domain analysis → Saves to `scans.json` → Returns result
3. Frontend displays result with domain breakdown and threat indicators

### Step-by-Step User Flow
1. User clicks "URL Scanner" in sidebar or "Scan URL" quick action
2. Enters suspicious URL in input field
3. Clicks "Scan URL" button
4. Loading spinner shows during analysis
5. Result card appears with:
   - Risk ring with score
   - Domain information (domain, TLD, subdomains, protocol)
   - Detected threat indicators
   - Recommendations for what to do

---

## Module 4: Security Health Score

### Purpose
A single number (0-100) that represents the user's overall security posture based on their scan history. Higher score = fewer threats relative to total scans.

### Why We Created It
Users need a simple, intuitive metric to track their security over time. Raw numbers like "10 threats detected" don't tell you if that's good or bad. The health score contextualizes it: if you scanned 100 messages and found 5 threats, your score is 95 (Excellent).

### How It Works Internally

**Formula:**
```
Security Health Score = 100 - threatRate%
```
Where `threatRate% = (threatsDetected / totalScans) * 100`

**Thresholds:**
- 95-100 = Excellent (green trend)
- 80-94 = Good (green trend)
- 60-79 = Warning (red trend)
- 0-59 = Critical (red trend)

**Backend:**
The dashboard controller already calculates `threatRate`. The frontend computes the health score from this.

**Frontend:**
1. Receives `threatRate` from dashboard API
2. Calculates `healthScore = 100 - threatRate`
3. Determines label and color based on thresholds
4. Animates the counter
5. Updates the trend badge (Excellent/Good/Warning/Critical)

### Files Involved
- `backend/src/api/v1/controllers/dashboardController.js` — Provides `threatRate` in stats
- `frontend/src/js/main.js` — `getHealthInfo()`, health score calculation and display
- `frontend/index.html` — Security Health stat card

### Data Flow
1. Dashboard loads → Gets `threatRate` from backend
2. Frontend calculates `healthScore = 100 - threatRate`
3. Determines status label and trend color
4. Animates counter and updates badge

### Example
- Total scans: 20
- Threats detected: 10
- Threat rate: 50%
- Security Health Score: 50 (Critical)

---

## Module 5: Threat Distribution Analytics

### Purpose
A doughnut chart showing the breakdown of all detected threat types. Users can see which kinds of threats they face most often.

### Why We Created It
Raw numbers don't show patterns. A user might see "5 threats" but not realize 4 of them are phishing. The distribution chart reveals the threat landscape at a glance.

### How It Works Internally

**Backend:**
1. Groups all scans by `threatType`
2. Counts occurrences of each type
3. Assigns a color to each type (Phishing=red, Scam=orange, Safe=green, etc.)
4. Returns array of `{ name, value, color }`

**Frontend:**
1. Receives distribution array from dashboard API
2. Uses Chart.js to render doughnut chart
3. Cutout set to 70% for modern donut appearance
4. Legend positioned at bottom with colored dots
5. Hover shows tooltip with count

### Files Involved
- `backend/src/api/v1/controllers/dashboardController.js` — `getDistribution()` function
- `frontend/src/js/main.js` — `updateThreatDistributionChart()`
- `frontend/index.html` — Canvas element for chart

### Example Data
```json
[
  { "name": "Phishing", "value": 5, "color": "#ef4444" },
  { "name": "Scam", "value": 3, "color": "#f97316" },
  { "name": "Social Engineering", "value": 2, "color": "#a855f7" },
  { "name": "Safe", "value": 6, "color": "#22c55e" }
]
```

---

## Module 6: Scan Activity Analytics

### Purpose
A line chart showing scan volume over the last 7 days. Users can see their activity patterns and identify spikes in threat detection.

### Why We Created It
Users need to understand their scanning behavior over time. Are they scanning more on weekdays? Did threats spike on a particular day? The activity chart answers these questions.

### How It Works Internally

**Backend:**
1. Generates last 7 days as date strings
2. For each day, counts total scans and threats
3. Returns array of `{ date, scans, threats }`

**Frontend:**
1. Receives activity array
2. Uses Chart.js line chart with:
   - Cyan line color
   - Filled area under line (8% opacity)
   - Smooth tension (0.4) for curved lines
   - Data points with hover effect

### Files Involved
- `backend/src/api/v1/controllers/dashboardController.js` — `getActivity()` function
- `frontend/src/js/main.js` — `updateScanActivityChart()`
- `frontend/index.html` — Canvas element for chart

### Example Data
```json
[
  { "date": "2026-06-11", "scans": 0, "threats": 0 },
  { "date": "2026-06-12", "scans": 0, "threats": 0 },
  { "date": "2026-06-13", "scans": 2, "threats": 1 },
  { "date": "2026-06-14", "scans": 5, "threats": 2 },
  { "date": "2026-06-15", "scans": 3, "threats": 1 },
  { "date": "2026-06-16", "scans": 1, "threats": 0 },
  { "date": "2026-06-17", "scans": 9, "threats": 6 }
]
```

---

## Complete Folder Structure

```
CyberShield AI/
├── backend/
│   ├── server.js                          # Main Express server entry point
│   ├── package.json                       # Backend dependencies
│   ├── src/
│   │   ├── api/
│   │   │   └── v1/                        # API version 1
│   │   │       ├── index.js               # Route aggregator (mounts all routes)
│   │   │       ├── routes/
│   │   │       │   ├── analyze.js         # Threat Analyzer API endpoint
│   │   │       │   ├── url.js             # URL Scanner API endpoint
│   │   │       │   └── dashboard.js       # Dashboard data API endpoint
│   │   │       └── controllers/
│   │   │           └── dashboardController.js  # Dashboard data aggregation logic
│   │   ├── config/
│   │   │   ├── index.js                   # Configuration settings
│   │   │   └── logger.js                  # Logging setup
│   │   ├── core/
│   │   │   └── ai/
│   │   │       └── hermesService.js       # AI service integration (placeholder)
│   │   └── data/
│   │       └── scans.json                 # All scan results stored here
│   └── src/api/data/scans.json            # Legacy data file (not used)
│
├── frontend/
│   ├── index.html                         # Single-page application (all views)
│   ├── package.json                       # Frontend metadata
│   └── src/
│       ├── css/
│       │   └── main.css                   # All styles (5500+ lines)
│       └── js/
│           └── main.js                    # All frontend logic (3300+ lines)
│
└── README.md
```

### File-by-File Explanation

#### `backend/server.js`
**Why it exists:** This is the entry point. Without it, nothing runs.
**What it does:**
- Creates Express app
- Sets up security middleware (Helmet for headers, CORS for cross-origin, Rate Limiting for abuse prevention)
- Enables compression (gzip) for faster responses
- Adds request logging (Morgan)
- Serves static frontend files
- Mounts API routes at `/api/v1`
- Adds health check endpoint
- Handles 404s and global errors
- Starts server on port 3000

**How it connects:** Everything flows through here. Frontend requests hit this server, which routes them to the appropriate API handler.

#### `backend/src/api/v1/index.js`
**Why it exists:** Central route registry. Keeps `server.js` clean.
**What it does:** Imports and mounts all route modules under `/api/v1`.
**Current routes:**
- `/api/v1/analyze` → `analyze.js`
- `/api/v1/url` → `url.js`
- `/api/v1/dashboard` → `dashboard.js`

#### `backend/src/api/v1/routes/analyze.js`
**Why it exists:** The core threat detection engine.
**What it does:**
- Defines `POST /api/v1/analyze` endpoint
- Contains `analyzeMessageFallback()` — the multi-factor analysis engine
- Reads/writes `scans.json` for persistence
- Returns structured threat analysis result

**Key logic:**
```javascript
// Multi-factor scoring
urgencyPatterns → +10 points
credentialPatterns → +25 points
suspiciousURLPatterns → +15 points
impersonationPatterns → +8 points
fearPatterns → +12 points
financialPatterns → +10 points

// Score cap: 100
// Severity mapping: 0-39 Low, 40-59 Medium, 60-79 High, 80-100 Critical
```

#### `backend/src/api/v1/routes/url.js`
**Why it exists:** URL-specific threat detection.
**What it does:**
- Defines `POST /api/v1/url/analyze` endpoint
- Contains `analyzeURLFallback()` — domain analysis engine
- Parses URLs, checks TLDs, detects impersonation
- Reads/writes `scans.json`

**Key logic:**
```javascript
// Risk factors
suspicious TLD (.tk, .ml, .xyz) → +25 points
IP address instead of domain → +30 points
brand impersonation → +35 points
phishing path (/login, /verify) → +20 points
excessive subdomains → +15 points
HTTP instead of HTTPS → +10 points
```

#### `backend/src/api/v1/routes/dashboard.js`
**Why it exists:** Simple route wrapper for dashboard controller.
**What it does:**
- Defines `GET /api/v1/dashboard` endpoint
- Calls `dashboardController.getDashboard()`

#### `backend/src/api/v1/controllers/dashboardController.js`
**Why it exists:** Separates data logic from route handling.
**What it does:**
- `loadScans()` — Reads `scans.json` from disk
- `calculateStats()` — Computes totals, threats, safe, critical, threat rate
- `getActivity()` — Groups scans by day for 7-day chart
- `getDistribution()` — Groups scans by threat type for doughnut chart
- `getRecentScans()` — Returns last 10 scans with key fields
- `getDashboard()` — Orchestrates all above and returns combined response

**Why force reload:** The controller calls `loadScans()` twice to ensure fresh data. This prevents stale in-memory data from returning incorrect stats after new scans are added by other routes.

#### `backend/src/data/scans.json`
**Why it exists:** Simple JSON database. No MongoDB/Redis needed for MVP.
**What it stores:** Array of scan objects:
```json
[
  {
    "id": "uuid",
    "timestamp": "ISO date",
    "inputType": "email|sms|url|...",
    "inputContent": "raw input",
    "result": {
      "riskScore": 65,
      "threatType": "Social Engineering",
      "severity": "High",
      "explanation": "...",
      "indicators": [...],
      "recommendations": [...]
    }
  }
]
```

#### `frontend/index.html`
**Why it exists:** Single-page application. All views in one file.
**What it contains:**
- Landing page (hero, features, stats preview, CTA)
- Dashboard page (stats, charts, panels, quick actions)
- Threat Analyzer page (form + result card)
- URL Scanner page (form + result card)
- Sidebar navigation (3 items)
- Header with search and notifications

**Why one file:** For an MVP with 3 modules, splitting into multiple HTML files adds complexity without benefit. The JS handles view switching.

#### `frontend/src/js/main.js`
**Why it exists:** All frontend logic in one place.
**What it does:**
- `initializeApp()` — Bootstraps everything on page load
- `initScrollAnimations()` — Intersection Observer for fade-up effects
- `initMouseParallax()` — Mouse tracking for hero section depth
- `animateCounter()` — Smooth number counting animation
- `loadLandingStats()` — Fetches dashboard data for landing page counters
- `initLandingPage()` — Landing page button handlers
- `initSidebar()` — Back button to return to landing
- `initNavigation()` — Page switching with transitions
- `initQuickActions()` — Dashboard quick action buttons
- `loadDashboardData()` — Fetches and renders all dashboard data
- `getHealthInfo()` — Security score calculation and labeling
- `updateRecentAnalysis()` — Populates recent analysis table
- `updateHighRiskAlerts()` — Populates alerts panel
- `updateLatestScan()` — Shows latest scan detail card
- `updateThreatDistributionChart()` — Renders doughnut chart
- `updateScanActivityChart()` — Renders line chart
- `initAnalyzer()` — Form handling for message analysis
- `displayAnalyzerResult()` — Renders analysis result card
- `initURLScanner()` — Form handling for URL scanning
- `displayURLResult()` — Renders URL result card
- Utility functions: `getSeverityClass()`, `getSeverityLabel()`, `getBadgeBackground()`, etc.

#### `frontend/src/css/main.css`
**Why it exists:** All styles in one file for simplicity.
**What it contains:**
- CSS variables for colors, spacing, fonts
- Animated background (5 floating gradient orbs)
- Landing page styles (hero, features, stats preview)
- Dashboard styles (stats cards, charts, panels)
- Analyzer/Scanner styles (forms, result cards, risk rings)
- Glassmorphism effects (backdrop-filter blur)
- Entrance animations (fade-up, float-in)
- Hover effects and transitions
- Responsive breakpoints (1200px, 992px, 768px)

---

## Complete Project Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Landing    │  │  Dashboard  │  │  Analyzer   │         │
│  │  Page       │  │  Page       │  │  Page       │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│         │                │                │                 │
│         └────────────────┴────────────────┘                 │
│                         │                                    │
│              ┌──────────┴──────────┐                        │
│              │   frontend/main.js   │                        │
│              │   (Vanilla JS)         │                        │
│              └──────────┬──────────┘                        │
│                         │                                    │
│              HTTP Requests (fetch API)                       │
│                         │                                    │
└─────────────────────────┼────────────────────────────────────┘
                          │
┌─────────────────────────┼────────────────────────────────────┐
│                         │                                    │
│              ┌──────────┴──────────┐                        │
│              │   backend/server.js  │                        │
│              │   (Express.js)       │                        │
│              │   Port 3000          │                        │
│              └──────────┬──────────┘                        │
│                         │                                    │
│         ┌───────────────┼───────────────┐                   │
│         │               │               │                    │
│    ┌────┴────┐    ┌────┴────┐    ┌────┴────┐              │
│    │/analyze │    │  /url   │    │/dashboard│              │
│    │  POST   │    │  POST   │    │   GET   │              │
│    └────┬────┘    └────┬────┘    └────┬────┘              │
│         │               │               │                    │
│    ┌────┴────┐    ┌────┴────┐    ┌────┴────┐              │
│    │analyze. │    │  url.js │    │dashboard│              │
│    │   js    │    │         │    │Controller│              │
│    └────┬────┘    └────┬────┘    └────┬────┘              │
│         │               │               │                    │
│         └───────────────┼───────────────┘                   │
│                         │                                    │
│              ┌──────────┴──────────┐                        │
│              │   backend/src/data/  │                        │
│              │      scans.json      │                        │
│              │   (JSON Database)    │                        │
│              └─────────────────────┘                        │
│                                                            │
│                        SERVER                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Request Flow

### 1. User Opens Application
```
Browser → GET http://localhost:3000/
server.js → Serves frontend/index.html
→ Browser loads HTML → Loads CSS → Loads JS
→ JS initializes app → Sets up event listeners
```

### 2. User Analyzes a Message
```
User clicks "Analyze Message" → fills form → clicks submit
frontend/main.js → POST /api/v1/analyze {type, content, sender}
server.js → routes to analyze.js
analyze.js → analyzeMessageFallback() → calculates risk score
→ saves to scans.json → returns result
frontend/main.js → displays result card with animated risk ring
```

### 3. User Scans a URL
```
User clicks "Scan URL" → enters URL → clicks submit
frontend/main.js → POST /api/v1/url/analyze {url}
server.js → routes to url.js
url.js → analyzeURLFallback() → parses domain → checks TLD
→ checks impersonation → calculates risk score
→ saves to scans.json → returns result
frontend/main.js → displays result with domain info
```

### 4. Dashboard Loads
```
User enters dashboard
frontend/main.js → GET /api/v1/dashboard
server.js → routes to dashboard.js → dashboardController.getDashboard()
Controller → loadScans() → reads scans.json
→ calculateStats() → getActivity() → getDistribution() → getRecentScans()
→ Returns combined JSON
frontend/main.js → animates counters → renders charts → populates panels
```

---

## Threat Analysis Flow (Detailed)

```
1. User Input
   "URGENT: Your bank account has been compromised. 
    Click here immediately to verify: http://evil-bank.tk/login"

2. Backend Processing (analyze.js)
   a. Lowercase content for pattern matching
   b. Check urgency patterns:
      - Found "urgent" → +10 points
      - Found "immediately" → +10 points
   c. Check credential patterns:
      - Found "account" → +25 points
   d. Check suspicious URLs:
      - Found "http://" → +15 points
      - Found "evil-bank.tk" → +15 points (suspicious TLD)
   e. Check impersonation:
      - Found "bank" → +8 points
   f. Check fear tactics:
      - Found "compromised" → +12 points
   
   Total score: 10 + 10 + 25 + 15 + 15 + 8 + 12 = 95
   Capped at 100 → 95
   
   Severity: Critical (80-100)
   Threat Type: Phishing (dominant: credential + URL + impersonation)
   
   Indicators generated:
   - Urgency: "Creates false time pressure"
   - Credential: "Requests sensitive information"
   - Suspicious URL: "Contains HTTP and suspicious domain"
   - Impersonation: "Impersonates bank brand"
   - Fear: "Uses account compromise scare tactic"
   
   Recommendations generated:
   - "Do not click any links"
   - "Contact your bank directly"
   - "Report as phishing"

3. Data Storage
   → Append to scans.json with UUID and timestamp

4. Response to Frontend
   → JSON with score, type, severity, indicators, recommendations

5. Frontend Display
   → Risk ring animates to 95/100 (red)
   → Badge shows "Phishing" (red)
   → Severity shows "Critical"
   → Assessment paragraph explains the threat
   → Indicators list with evidence
   → Recommendations with actionable steps
```

---

## URL Scanning Flow (Detailed)

```
1. User Input
   "http://bank-login.tk/verify"

2. Backend Processing (url.js)
   a. Normalize URL → add https:// if missing
   b. Parse URL → hostname = "bank-login.tk"
   c. Extract TLD → "tk" (suspicious) → +25 points
   d. Check IP → not an IP
   e. Check brand impersonation:
      - "bank" found in hostname
      - Not in official bank domains list → +35 points
   f. Check phishing path:
      - "/verify" found → +20 points
   g. Check protocol:
      - HTTP instead of HTTPS → +10 points
   
   Total score: 25 + 35 + 20 + 10 = 90
   
   Severity: Critical (80-100)
   Threat Type: Phishing
   
   URL Info:
   - Domain: bank-login.tk
   - TLD: tk
   - Subdomains: 0
   - Protocol: http
   
   Indicators:
   - Suspicious TLD: .tk
   - Brand impersonation: Bank
   - Phishing path: /verify
   - No HTTPS encryption
   
   Recommendations:
   - "Do not visit this URL"
   - "Report to IT security"

3. Data Storage
   → Append to scans.json

4. Response to Frontend
   → JSON with score, URL info, indicators, recommendations

5. Frontend Display
   → Risk ring animates to 90/100 (red)
   → Domain info grid shows breakdown
   → Threat indicators listed
   → Recommendations shown
```

---

## Dashboard Analytics Flow

```
1. Frontend Request
   GET /api/v1/dashboard

2. Backend Processing (dashboardController.js)
   a. loadScans() → reads scans.json
   b. Force reload → reads again (ensures fresh data)
   c. calculateStats(freshScans):
      - totalScans = scans.length
      - threatsDetected = count where threatType !== "Safe"
      - safeMessages = count where threatType === "Safe"
      - criticalAlerts = count where severity === "Critical"
      - threatRate = (threats / total) * 100
   d. getActivity(freshScans):
      - Generate last 7 dates
      - For each date: count scans and threats
   e. getDistribution(freshScans):
      - Group by threatType
      - Count each type
      - Assign colors
   f. getRecentScans(freshScans):
      - Sort by timestamp descending
      - Take top 10
      - Extract id, timestamp, type, content, threatType, riskScore, severity
   
   g. Return combined object

3. Frontend Processing (main.js)
   a. Animate counters:
      - totalScans: 0 → 20 (800ms, ease-out cubic)
      - threatsDetected: 0 → 10
      - safeMessages: 0 → 6
      - securityHealthScore: 0 → 37 (100 - 63% threat rate)
   b. Update health trend badge:
      - Score 37 = Critical (red, downward trend)
   c. Render threat distribution chart:
      - Doughnut chart with 4 segments
      - Phishing: 5 (red)
      - Scam: 3 (orange)
      - Safe: 6 (green)
      - Social Engineering: 2 (purple)
   d. Render scan activity chart:
      - Line chart with 7 data points
      - Shows scan volume over week
   e. Populate recent analysis table:
      - Last 5 scans with time, type, score, severity
   f. Populate high risk alerts:
      - Scans with score >= 60
      - Shows alert icon, threat name, date, score
   g. Show latest scan card:
      - Most recent scan with full details
```

---

## Security Score Calculation Flow

```
1. Backend provides raw data:
   - totalScans: 20
   - threatsDetected: 10
   - threatRate: 50%

2. Frontend calculates health score:
   healthScore = 100 - threatRate
   healthScore = 100 - 50 = 50

3. Determine status:
   50 < 60 → "Critical"

4. Determine trend class:
   "Critical" → trend-down (red styling)

5. Update UI:
   - Counter animates to 50
   - Label shows "Security Health"
   - Badge shows "Critical" in red
   - Trend icon shows downward arrow

Example scenarios:
- 100 scans, 5 threats = 95% health → Excellent
- 100 scans, 20 threats = 80% health → Good
- 100 scans, 40 threats = 60% health → Warning
- 100 scans, 50 threats = 50% health → Critical
```

---

## What Hermes Implemented During Development

### Completed Features

**Backend Features:**
1. **Express server** with security middleware (Helmet, CORS, Rate Limiting, Compression)
2. **Threat Analyzer API** (`POST /api/v1/analyze`) — Multi-factor message analysis engine with 6 detection categories (urgency, credentials, URLs, impersonation, fear, financial)
3. **URL Scanner API** (`POST /api/v1/url/analyze`) — Domain parsing, TLD reputation check, brand impersonation detection, phishing path detection
4. **Dashboard API** (`GET /api/v1/dashboard`) — Real-time stats calculation, 7-day activity tracking, threat distribution, recent scans
5. **JSON persistence** — All scans saved to `scans.json` with UUIDs and timestamps
6. **Health check endpoint** (`GET /health`) — Server status monitoring
7. **Global error handling** — 404 handler and error middleware

**Frontend Features:**
1. **Landing page** — Hero section with animated gradient background, floating preview card, feature cards, live statistics preview, CTA
2. **Animated background** — 5 floating gradient orbs (blue/cyan/purple) with 18-25s float animations
3. **Mouse parallax** — Hero elements shift based on mouse position for depth
4. **Scroll animations** — Intersection Observer triggers fade-up effects
5. **Animated counters** — Numbers count up with ease-out cubic easing
6. **Glassmorphism design** — Backdrop-filter blur, transparency, soft borders throughout
7. **Dashboard** — 4 stat cards, 2 charts (doughnut + line), recent analysis table, high risk alerts, latest scan card, quick actions
8. **Threat Analyzer page** — Type selector, message input, sender input, result card with animated risk ring
9. **URL Scanner page** — URL input, result card with domain breakdown
10. **Security Health Score** — Dynamic score calculation with status badges
11. **Sidebar navigation** — 3-item nav with active states and smooth transitions
12. **Page transitions** — Fade + translateY animations between views
13. **Responsive design** — Breakpoints at 1200px, 992px, 768px

**UI Improvements:**
1. Replaced static background with animated gradient orbs
2. Added mouse parallax to hero section
3. Implemented scroll-triggered entrance animations
4. Added floating card effects (6px vertical motion)
5. Created animated risk rings with SVG stroke-dashoffset
6. Added gradient shine sweep effect on primary buttons
7. Implemented glassmorphism cards with hover lift
8. Added pulse animations for live indicators and badges
9. Created smooth page transition system
10. Built responsive grid layouts for all screen sizes

**Bug Fixes:**
1. Fixed `scans.json` path issues across all routes (changed from `../../data` to `../../../data/scans.json`)
2. Fixed stale dashboard data by adding force reload from disk
3. Fixed port conflicts by killing zombie Node processes before restart
4. Fixed empty state handling when no scans exist
5. Fixed chart re-rendering by destroying old Chart.js instances

**Performance Optimizations:**
1. Used `will-change: transform` for animated orbs (GPU acceleration)
2. Implemented requestAnimationFrame for smooth counter animations
3. Added compression middleware (gzip) for API responses
4. Used Intersection Observer instead of scroll event listeners
5. Chart.js instances destroyed before re-rendering to prevent memory leaks

---

## How to Present This Project in 5 Minutes

### The Script

**[0:00-0:30] Hook — The Problem**
> "Cyber attacks start with a message. Phishing emails, scam SMS, fake WhatsApp alerts — they trick people into clicking malicious links or sharing passwords. I built CyberShield AI to solve this. It's an AI-powered threat detection platform that analyzes suspicious messages and URLs in real-time."

**[0:30-1:00] Demo — The Product**
> "Let me show you. Here's the landing page with animated background and live statistics. I click 'Enter Dashboard' — this is the command center. Four stat cards show total scans, threats detected, safe messages, and a security health score. The score is calculated as 100 minus the threat rate — so 95% means excellent security."

**[1:00-1:45] Feature 1 — Threat Analyzer**
> "The first core feature is the Threat Analyzer. I paste a suspicious email: 'URGENT, your bank account compromised, click here.' I select 'Email' type and click Analyze. The backend runs a multi-factor analysis engine — it checks for urgency words, credential requests, suspicious URLs, brand impersonation, fear tactics, and financial lures. Each factor adds risk points. This message scores 65 — High Risk, Social Engineering. The result shows an animated risk ring, detected indicators with evidence, and actionable recommendations."

**[1:45-2:30] Feature 2 — URL Scanner**
> "The second feature is the URL Scanner. I enter a suspicious link: 'bank-login.tk/verify.' The backend parses the domain, checks the TLD — .tk is a known suspicious extension — detects brand impersonation of a bank, finds a phishing path '/verify', and notes it's HTTP not HTTPS. Score: 85, Critical, Phishing. The result breaks down the domain info and explains exactly why it's dangerous."

**[2:30-3:15] Feature 3 — Dashboard Analytics**
> "Everything feeds into the Dashboard. Two charts show threat distribution — which types of attacks you face — and scan activity over the last 7 days. The Recent Analysis table shows the last 5 scans. High Risk Alerts panel flags anything with score over 60. And the Latest Scan card shows the most recent result in detail. All data persists in a JSON file — every scan is saved with a UUID and timestamp."

**[3:15-3:45] Technical Architecture**
> "Technically, it's a Node.js Express backend with vanilla JavaScript frontend — no React, no frameworks, just clean HTML/CSS/JS. The backend has three API routes: analyze, url, and dashboard. Data stores in a JSON file. Security includes Helmet headers, CORS, rate limiting, and compression. The frontend uses Chart.js for analytics, CSS animations for the background, and Intersection Observer for scroll effects."

**[3:45-4:15] What I Learned**
> "What I learned: building a scoring engine from scratch taught me about weighted risk analysis. I learned to structure Express routes with controllers for separation of concerns. I implemented proper error handling and learned why you should always read data from disk, not cache, when multiple routes write to the same file. The animated UI taught me about CSS transforms, requestAnimationFrame, and performance optimization."

**[4:15-5:00] Closing**
> "This is an MVP focused on three things: analyze messages, scan URLs, and visualize results. Future improvements could include integrating a real AI API like OpenAI for natural language analysis, adding user authentication, switching to MongoDB for scale, and implementing email/Slack notifications for critical alerts. The core value proposition is simple: paste anything suspicious, get an instant threat assessment, and know exactly what to do next."

### Key Points to Emphasize
1. **You built the scoring engine yourself** — not just calling an API
2. **You thought about UX** — animations, transitions, responsive design
3. **You handled real engineering challenges** — file paths, stale data, port conflicts
4. **You kept it simple** — no over-engineering, JSON instead of MongoDB, vanilla JS instead of React
5. **You understand the full stack** — frontend, backend, API design, data flow

### If They Ask Technical Questions
- **"Why JSON instead of a database?"** → "For an MVP, JSON is simpler. No setup, no schema, easy to inspect. For production I'd use MongoDB or PostgreSQL."
- **"Why no React/Vue?"** → "With only 3 views, a framework adds complexity without benefit. Vanilla JS keeps it lightweight and fast."
- **"How accurate is the scoring?"** → "It's a weighted heuristic engine. Each pattern has a point value based on severity. It's designed to catch obvious threats. For production I'd integrate a real AI model."
- **"What's the architecture?"** → "Express server serves static frontend and handles API routes. Three route files, one controller for dashboard aggregation. All data flows through scans.json."

---

## Quick Reference: API Endpoints

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/` | Serves frontend | None |
| GET | `/health` | Server status | None |
| GET | `/api/v1/dashboard` | Dashboard data | None |
| POST | `/api/v1/analyze` | Analyze message | `{type, content, sender}` |
| POST | `/api/v1/url/analyze` | Scan URL | `{url}` |

## Quick Reference: File Responsibilities

| File | Responsibility |
|------|---------------|
| `backend/server.js` | Express app setup, middleware, routes, error handling |
| `backend/src/api/v1/index.js` | Route registry (mounts all API routes) |
| `backend/src/api/v1/routes/analyze.js` | Message analysis engine + POST endpoint |
| `backend/src/api/v1/routes/url.js` | URL analysis engine + POST endpoint |
| `backend/src/api/v1/routes/dashboard.js` | Dashboard GET endpoint wrapper |
| `backend/src/api/v1/controllers/dashboardController.js` | Data aggregation logic |
| `backend/src/data/scans.json` | All scan results (JSON database) |
| `frontend/index.html` | Single-page app (all views) |
| `frontend/src/js/main.js` | All frontend logic |
| `frontend/src/css/main.css` | All styles |

## Quick Reference: Data Storage Format

```json
{
  "id": "uuid-v4-string",
  "timestamp": "2026-06-17T10:00:00.000Z",
  "inputType": "email|sms|whatsapp|chat|url",
  "inputContent": "the raw input text or URL",
  "result": {
    "riskScore": 0-100,
    "threatType": "Safe|Phishing|Scam|Social Engineering|...",
    "severity": "Low|Medium|High|Critical",
    "explanation": "human-readable analysis",
    "indicators": [
      { "type": "category", "description": "...", "evidence": "..." }
    ],
    "recommendations": ["action 1", "action 2", "action 3"]
  }
}
```

---

*End of walkthrough. Good luck with your presentation!*
