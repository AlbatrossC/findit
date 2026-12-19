# FindIt

**Lost Something? Let's Help You Find It.**

FindIt is a community lost-and-found portal built with the **MERN** stack (MongoDB, Express.js, React.js, Node.js). People can report lost or found belongings, search and filter reports, and send private possible-match notes to listing owners without exposing personal contact details publicly.

---

## Table of Contents

- [Problem](#problem)
- [Features and Functionality](#features-and-functionality)
- [Technologies Used](#technologies-used)
- [Application Architecture](#application-architecture)
- [Data Models & REST API](#data-models--rest-api)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
- [Verification & Testing](#verification--testing)
- [Short Demonstration & Screenshots](#short-demonstration--screenshots)
- [AI Development Experience (Code0)](#ai-development-experience-code0)
- [Known Limitations](#known-limitations)

---

## Problem

Lost-item reports are often scattered across group chats and social posts. FindIt keeps reports in one searchable place and lets people coordinate possible matches privately without publishing phone numbers or email addresses.

---

## Features and Functionality

- **Authentication & Sessions**: Register and sign in with a persistent JWT session (`bcryptjs` salted password hashing, protected client routes, and automatic `401` session cleanup).
- **Lost & Found Reporting**: Publish lost or found reports with title, category, description, city, neighborhood/area, date (validated not in the future), optional identifying details, and a photo.
- **Photo Management**: Upload JPEG, PNG, or WebP photos (validated by MIME type, size limit, and binary magic-byte signature), replace photos on edit, or remove a saved photo without replacement.
- **Search, Filter & Shareable URLs**: Browse reports and filter by type (`LOST` / `FOUND`), category, city, area, status (`OPEN` / `RESOLVED`), keyword search, and sort order—all synced to URL query parameters.
- **Private Possible Matches (Claims)**: Signed-in users can submit private match notes to a listing owner. Returning claimants see their live match status (`PENDING`, `ACCEPTED`, or `DECLINED`) directly on the item page.
- **Owner Dashboard**: Manage your listings (edit open reports, delete, mark resolved), review received claims with a pending count badge and **All / Pending** filter, and track submitted claims.
- **Atomic Resolution Rules**: Only one claim can be accepted per listing; marking a listing resolved declines remaining pending claims and blocks new submissions.

---

## Technologies Used

| Area | Stack |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS, React Router v6, Axios, Context API, Lucide React |
| Backend | Node.js 22 (ESM), Express.js 4, `express-validator`, Helmet, CORS, `express-rate-limit` |
| Database | MongoDB & Mongoose 8 |
| Authentication | JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` |
| Image Handling | Multer (in-memory validation) & local disk storage (`server/uploads`) |
| Testing & Lint | Node test runner, Supertest, `mongodb-memory-server` (API); Vitest, React Testing Library, `jsdom` (Client); ESLint 9 |

---

## Application Architecture

FindIt uses an npm workspaces monorepo (`client/` and `server/`). For a detailed file-by-file and function-by-function explanation, see [ARCHITECTURE.md](./ARCHITECTURE.md) and [FindIt_Technical_Presentation.pptx](./FindIt_Technical_Presentation.pptx).

```text
React SPA (client/) ──▶ Axios + JWT Interceptor ──▶ Express API (server/app.js)
                                                       ├── Helmet, CORS, Rate Limiters
                                                       ├── Routes & Validators (express-validator, Multer)
                                                       ├── Controllers & Services (ownership, atomic claim rules)
                                                       └── Mongoose Models ──▶ MongoDB + Local Disk (/uploads)
```

- **Client (`client/`)**: Uses React Router v6 with `ProtectedRoute` guards, `AuthProvider` and `ToastProvider` contexts, Axios request/response interceptors, and URL-synced search state (`useSearchParams`).
- **Server (`server/`)**: Separates `routes/` (URL mapping & middleware), `controllers/` (HTTP handling), `services/` (business rules & image management), `models/` (Mongoose schemas & indexes), `validators/` (`express-validator` rules), and centralized `middleware/` (`requireAuth`, `validateRequest`, `imageUpload`, `errorHandler`).
- **Privacy & Integrity**: Public listing endpoints only populate `createdBy.name` (never `email`). Claims are private to the listing owner and the claimant. Accepting a claim uses an atomic `Item.findOneAndUpdate` guard so two claims can never be accepted concurrently.

### Project Structure

```text
.
├── client/
│   ├── App.jsx             # Route definitions
│   ├── App.test.jsx        # Vitest + Testing Library UI tests
│   ├── api.js              # Axios instance + JWT & 401 interceptors
│   ├── auth.jsx            # AuthProvider & useAuth hook
│   ├── auth-pages.jsx      # Login & Register pages
│   ├── claims.js           # Claims API helpers
│   ├── items.js            # Items API helpers
│   ├── item-ui.jsx         # ItemCard, ItemGrid, TypeBadge
│   ├── layout.jsx          # Header, mobile nav, footer, ProtectedRoute
│   ├── pages.jsx           # Home, BrowseItems, ItemDetails, ReportItem, Dashboard, NotFound
│   ├── ui.jsx              # ToastProvider, Button, Input, Loading, EmptyState
│   └── eslint.config.js    # ESLint 9 config for React
├── server/
│   ├── app.js              # Express app, security middleware, routes
│   ├── server.js           # DB connection & HTTP server startup
│   ├── app.test.js         # Supertest + mongodb-memory-server API tests
│   ├── assets/             # Tracked demo images for seed script
│   ├── config/             # MongoDB connection & upload directory config
│   ├── controllers/        # authController, itemController, claimController
│   ├── middleware/         # auth, validation, upload, error handling
│   ├── models/             # User, Item, Claim Mongoose schemas
│   ├── routes/             # authRoutes, itemRoutes, claimRoutes
│   ├── scripts/            # seed-demo.js database seeder
│   ├── services/           # itemService, claimService, imageService
│   ├── utils/              # ApiError, generateToken
│   └── validators/         # express-validator rules
├── ARCHITECTURE.md         # Plain-English guide to every file & function
├── CODE0_LOG.md            # Detailed log of Code0 AI-assisted tasks
├── FindIt_Technical_Presentation.pptx
└── package.json            # Root npm workspaces & scripts
```

---

## Data Models & REST API

- **User**: `name`, unique lowercase `email`, bcrypt-hashed `password` (`select: false`), timestamps.
- **Item**: `title`, `type` (`LOST` | `FOUND`), `category`, `description`, `imageUrl`, `imageFilename`, `location` (`city`, `area`), `date`, `additionalDetails`, `status` (`OPEN` | `RESOLVED`), `acceptedClaim`, `createdBy`, text + compound indexes.
- **Claim**: `item`, `claimant`, `message`, `additionalDetails`, `status` (`PENDING` | `ACCEPTED` | `DECLINED`), unique `{ item, claimant }` index.

All API endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create account and return JWT |
| `POST` | `/auth/login` | Public | Sign in and return JWT |
| `GET` | `/auth/me` | Signed in | Return current user profile |
| `GET` | `/items` | Public | Search, filter, sort, and paginate reports |
| `GET` | `/items/:id` | Public | Get report details |
| `GET` | `/items/my-listings` | Signed in | List current user's reports |
| `POST` | `/items` | Signed in | Create report (supports multipart `image`) |
| `PUT` | `/items/:id` | Owner | Update open report (replace or `removeImage`) |
| `DELETE` | `/items/:id` | Owner | Delete report, claims, and image file |
| `PATCH` | `/items/:id/resolve` | Owner | Mark resolved and decline pending claims |
| `POST` | `/items/:id/claims` | Signed in | Submit a private possible match |
| `GET` | `/items/:id/claims` | Owner | List possible matches for one listing |
| `GET` | `/claims/received` | Signed in | List claims received on your listings |
| `GET` | `/claims/sent` | Signed in | List claims you submitted |
| `PATCH` | `/claims/:id` | Owner | Accept or decline a pending claim |

---

## Setup and Installation

### Prerequisites

- **Node.js 22** and **npm**
- **MongoDB Community Server** running locally (or a MongoDB Atlas URI)

### 1. Clone and install dependencies

```powershell
git clone https://github.com/AlbatrossC/findit.git
cd findit
npm install
```

### 2. Configure environment variables

Copy the example environment files and fill in your local values:

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

- **`server/.env`**:
  - `PORT=5000`
  - `CLIENT_ORIGIN=http://localhost:5173`
  - `MONGODB_URI=mongodb://127.0.0.1:27017/findit`
  - `JWT_SECRET=<long-random-secret>`
  - `JWT_EXPIRES_IN=7d`
  - `PUBLIC_SERVER_URL=http://localhost:5000`
- **`client/.env`**:
  - `VITE_API_URL=http://localhost:5000/api`

On Windows, verify MongoDB is running:

```powershell
Get-Service MongoDB
```

---

## Running the Application

Start both the Express API (`http://localhost:5000`) and Vite client (`http://localhost:5173`) together:

```powershell
npm run dev
```

Or run each workspace separately:

```powershell
npm run dev --workspace server
npm run dev --workspace client
```

### Seed Demo Data (Optional)

Populate 2 demo users, 4 sample reports, and 4 local images from `server/assets/`:

```powershell
npm run seed:demo --workspace server
```

---

## Verification & Testing

Run linting, automated tests (client + server), and the production build:

```powershell
npm run lint
npm test
npm run build
```

- **`npm run lint`**: Runs ESLint 9 across both `client` and `server` (`0` errors).
- **`npm test`**:
  - **Client (`client/App.test.jsx`)**: 4 Vitest + React Testing Library tests (Home rendering, `ProtectedRoute` redirect, registration password-mismatch validation, `TypeBadge`/`ItemCard`).
  - **Server (`server/app.test.js`)**: 8 integration tests via `node --test`, Supertest, and `mongodb-memory-server` (auth, ownership, search/filter/pagination, local image upload/replace/remove/delete, future-date & resolve rules, private claims & atomic acceptance).
- **`npm run build`**: Builds the production client bundle into `client/dist/`.

---

## Short Demonstration & Screenshots

After running `npm run seed:demo --workspace server` and `npm run dev`, you can walk through the full flow at `http://localhost:5173`:

1. **Home & Browse**: View recent open reports on `/` and filter by `LOST`/`FOUND`, category, city, or keyword on `/browse`.
2. **Sign In (Demo Accounts)**:
   - `aarav.demo@findit.local` / `FindItDemo!2026`
   - `mira.demo@findit.local` / `FindItDemo!2026`
3. **Private Possible Match**: Sign in as Aarav, open one of Mira's listings, and submit a private match note. Revisit the item to see your live `PENDING` status card.
4. **Owner Review & Resolve**: Sign in as Mira, open `/dashboard` → **Claims received**, filter by **Pending**, accept or decline the match, or mark the listing **Resolved**.

> **Note on screenshots**: Automated API, UI component, lint, and build checks have all been verified. Add desktop and mobile browser screenshots to this section before final submission if required.

---

## AI Development Experience (Code0)

I used the **Code0 VS Code Extension** throughout the development lifecycle to plan, scaffold, debug, and test FindIt, while independently inspecting every file and validating all behavior with automated tests. See [CODE0_LOG.md](./CODE0_LOG.md) for the detailed log.

### Specific Tasks Where Code0 Assisted

1. **Project Planning & Workspace Architecture**: Used Code0 to design the monorepo layout (`client/` + `server/`), Mongoose schemas, and layered Express architecture (`routes` → `controllers` → `services` → `models`). I independently verified the folder structure and confirmed clean separation of concerns.
2. **Backend API & Local Image Upload Pipeline**: Used Code0 to scaffold authentication (`JWT` + `bcryptjs`), item CRUD, private claim endpoints, and Multer image uploads. I inspected and verified magic-byte signature validation (`JPEG`/`PNG`/`WebP`), UUID filename generation, and atomic `findOneAndUpdate` claim acceptance.
3. **Responsive React Frontend & UX Flows**: Used Code0 to build the React Router pages (`Home`, `BrowseItems`, `ItemDetails`, `ReportItem`, `Dashboard`), Auth/Toast contexts, and URL-synced filters. I verified the production Vite build (`npm run build`) and refined edge cases like `blob:` URL cleanup, local timezone date validation, and photo removal on edit.
4. **Automated Testing & Bug Debugging**: Used Code0 to generate the isolated `mongodb-memory-server` + Supertest backend suite and Vitest frontend tests. When initial test runs surfaced bugs (partial `location` updates, Mongoose `sanitizeFilter` `$in` handling, and unpopulated `createdBy` on `resolveItem`), I traced the root causes, applied fixes, and verified all 12 tests and ESLint checks pass.

---

## Known Limitations

- Uploaded images are stored on the server's local disk (`server/uploads/`); a multi-server deployment would require shared object storage (e.g., S3).
- City and area are free-text fields without map/geocoding integration.
- Authentication stores the bearer JWT in `localStorage` rather than `HttpOnly` cookies.
- Manual desktop/mobile browser screenshots have not been captured in this repository yet.
