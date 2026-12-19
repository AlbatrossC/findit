# FindIt — Application Architecture & Code Guide

This guide explains how **FindIt** works from top to bottom in simple, practical terms. It covers the overall architecture, how data flows between the browser and the database, and what every file and function does.

---

## 1. High-Level Overview

FindIt is a **MERN** (MongoDB, Express.js, React.js, Node.js) web application divided into two workspaces in one repository:

- **`client/`** — A React single-page application (SPA) built with Vite and Tailwind CSS.
- **`server/`** — A REST API built with Node.js, Express, Mongoose, JWT authentication, and local image storage.

```mermaid
flowchart LR
  Browser["React Client (client/)"] -->|"HTTP / JSON / FormData + Bearer JWT"| API["Express API (server/app.js)"]
  API -->|"Middleware: Helmet, CORS, Rate Limit, Auth, Multer, Validation"| Controllers["Controllers & Services"]
  Controllers -->|"Mongoose Models"| DB[("MongoDB")]
  Controllers -->|"Save / Delete Images"| Disk["Local Disk (server/uploads/)"]
  Browser -->|"GET /uploads/<filename>"| Disk
```

---

## 2. End-to-End Request Flow

When a user interacts with FindIt, every request follows a predictable path:

1. **React UI (`client/pages.jsx`)**: The user clicks a button or submits a form (for example, creating a lost-item report).
2. **API Helper (`client/items.js` / `client/claims.js`)**: Calls the shared Axios instance in `client/api.js`.
3. **Axios Interceptors (`client/api.js`)**:
   - **Request interceptor**: Automatically attaches `Authorization: Bearer <token>` from `localStorage` (`findit_token`) if the user is signed in.
   - **Response interceptor**: If the API returns `401 Unauthorized` on a non-login request, it clears the expired token and dispatches `findit:unauthorized` so `AuthProvider` logs the user out cleanly.
4. **Express App (`server/app.js`)**: Applies security headers (`helmet`), CORS (`CLIENT_ORIGIN`), JSON body size limits (`100kb`), and rate limiting (`authLimiter` and `apiWriteLimiter`).
5. **Router (`server/routes/*.js`)**: Matches the URL and runs middleware in order:
   - `requireAuth` (verifies the JWT and loads `req.user`)
   - `imageUpload` & `validateUploadedImage` (for photo uploads)
   - `normalizeItemForm` (parses JSON `location` from multipart form data)
   - `express-validator` rules + `validateRequest` (returns `400` with field details if invalid)
6. **Controller (`server/controllers/*.js`)**: Reads `req.body`, `req.params`, `req.query`, `req.user`, and `req.file`, calls the appropriate service/model, and returns `{ success: true, message?, data }`.
7. **Service (`server/services/*.js`)**: Holds reusable business rules (ownership checks, search filters, preventing duplicate or invalid claims, and image file creation/deletion).
8. **Model (`server/models/*.js`)**: Mongoose enforces schema types, required fields, enums, and database indexes before saving to MongoDB.
9. **Error Middleware (`server/middleware/errorMiddleware.js`)**: Any thrown error or `next(error)` lands in `errorHandler`, which returns a consistent `{ success: false, message, details? }` JSON response.

---

## 3. Root Directory Files

| File | Purpose |
| --- | --- |
| `package.json` | Defines npm workspaces (`client`, `server`) and root scripts: `dev` (runs both servers together with `concurrently`), `build` (builds `client/dist`), `test` (runs both workspace test suites), and `lint` (runs ESLint across both workspaces). |
| `.gitignore` | Prevents `node_modules/`, `.env` files, `client/dist/`, `uploads/`, and logs from being committed to Git. |
| `README.md` | Project overview, API reference, setup instructions, verification commands, and known limitations. |
| `CODE0_LOG.md` | Documents the specific tasks where Code0 assisted during development, independent checks performed, and outcomes. |
| `ARCHITECTURE.md` | This file — plain-English explanation of every file, function, and workflow. |

---

## 4. Backend (`server/`) — File-by-File Breakdown

### Entry Points & Configuration

- **`server/server.js`**
  - Loads `.env` via `dotenv/config`.
  - Calls `connectDatabase()` to connect to MongoDB before accepting traffic.
  - Starts the Express server on `PORT` (default `5000`).
  - Handles `SIGINT` and `SIGTERM` for graceful shutdown (closes HTTP server and disconnects Mongoose).
- **`server/app.js`**
  - Creates and configures the Express `app` (kept separate from `server.js` so `app.test.js` can test it with `supertest` without binding a real port).
  - Security & parsing middleware: `app.disable('x-powered-by')`, `helmet()`, `cors()`, `express.json({ limit: '100kb' })`, `express.urlencoded()`.
  - Rate limiters:
    - `authLimiter`: Max 30 requests per 15 minutes on `/api/auth`.
    - `apiWriteLimiter`: Max 120 non-`GET` requests per 15 minutes on `/api/items` and `/api/claims` (skipped in `test` mode).
  - Static uploads: Serves `server/uploads/` at `/uploads` with `Cross-Origin-Resource-Policy: cross-origin` so the frontend (`localhost:5173`) can display images hosted on `localhost:5000`.
  - Mounts `/api/health`, `/api/auth`, `/api/items`, `/api/claims`, and ends with `notFound` and `errorHandler`.
- **`server/config/db.js`**
  - `connectDatabase(uri)`: Requires `MONGODB_URI`, enables `mongoose.set('sanitizeFilter', true)` to guard against NoSQL query-operator injection, and connects to MongoDB.
- **`server/config/uploads.js`**
  - Exports `uploadDirectory`, resolving to `server/uploads/` relative to the file using `import.meta.url`.

### Database Models (`server/models/`)

- **`server/models/User.js`**
  - Fields: `name` (2–80 chars), `email` (unique, lowercase, trimmed), `password` (`select: false` so it is never returned in queries by default), plus `timestamps`.
  - `pre('save')` hook: Hashes `password` with `bcryptjs` (salt rounds: `12`) whenever the password is created or modified.
  - `comparePassword(candidate)`: Compares a plain-text login password against the stored bcrypt hash.
  - `toPublicJSON()`: Returns `{ id, name, email, createdAt }` without the password hash.
- **`server/models/Item.js`**
  - Exports `ITEM_TYPES` (`['LOST', 'FOUND']`), `ITEM_STATUSES` (`['OPEN', 'RESOLVED']`), and `ITEM_CATEGORIES` (`['Electronics', 'Accessories', 'Documents', 'Bags', 'Clothing', 'Keys', 'Other']`).
  - Fields: `title`, `type`, `category`, `description`, `imageUrl`, `imageFilename`, `location` (`{ city, area }`), `date` (validated not to be in the future), `additionalDetails`, `status` (defaults to `'OPEN'`), `acceptedClaim` (ref to `Claim`), `createdBy` (ref to `User`).
  - Indexes: Text index on `title` + `description`, and compound indexes on `location.city` + `createdAt` and `type` + `category` + `status` + `createdAt` for fast filtering.
- **`server/models/Claim.js`**
  - Fields: `item` (ref `Item`), `claimant` (ref `User`), `message` (10–1000 chars), `additionalDetails` (optional, max 500 chars), `status` (`'PENDING'`, `'ACCEPTED'`, or `'DECLINED'`).
  - Unique compound index `{ item: 1, claimant: 1 }`: Guarantees at the database level that one user cannot submit duplicate claims on the same listing.

### Middleware (`server/middleware/`)

- **`server/middleware/authMiddleware.js`**
  - `requireAuth(req, _res, next)`: Reads the `Authorization: Bearer <token>` header, verifies the JWT with `JWT_SECRET`, `issuer: 'findit-api'`, and `audience: 'findit-client'`, loads the `User` from MongoDB, and attaches `req.user`. Rejects missing/invalid tokens with `401`.
- **`server/middleware/validateMiddleware.js`**
  - `validateRequest(req, _res, next)`: Checks `validationResult(req)` from `express-validator`. If errors exist, passes an `ApiError(400, 'Please correct the highlighted fields', details)` to the error handler.
- **`server/middleware/uploadMiddleware.js`**
  - `imageUpload`: Multer middleware storing a single `image` file in memory (`5 MB` max, `files: 1`), checking MIME type (`image/jpeg`, `image/png`, `image/webp`).
  - `hasValidSignature(buffer, mimeType)` & `validateUploadedImage`: Checks the actual file magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47...`, WebP `RIFF...WEBP`) so a renamed non-image file cannot spoof an upload.
  - `normalizeItemForm`: Parses `req.body.location` when sent as a JSON string inside `multipart/form-data`, or combines `location[city]` / `location[area]` fields into `req.body.location`.
- **`server/middleware/errorMiddleware.js`**
  - `notFound`: Converts unmatched routes into a `404 ApiError`.
  - `errorHandler`: Normalizes Mongoose `ValidationError` (`400`), `CastError` (`400`), duplicate key `11000` (`409`), and `MulterError` (`413` for oversized files, `400` otherwise) into clean JSON responses. Hides internal `500` error messages in `production`.

### Validators (`server/validators/`)

- **`authValidators.js`**: `registerRules` (name 2–80, valid normalized email, password 8–72) and `loginRules` (email, non-empty password).
- **`itemValidators.js`**: `itemIdRule` (valid Mongo ObjectId), `createItemRules`, `updateItemRules` (optional fields for partial updates), and `listItemRules` (validates query filters, pagination bounds, and sort order).
- **`claimValidators.js`**: `createClaimRules` (item ID, message 10–1000 chars, optional additionalDetails), `claimIdRule`, and `updateClaimRules` (`status` must be `'ACCEPTED'` or `'DECLINED'`).

### Routes, Controllers & Services

- **Authentication**:
  - `server/routes/authRoutes.js` maps `POST /register`, `POST /login`, and `GET /me`.
  - `server/controllers/authController.js`:
    - `register`: Checks if email already exists (`409`), creates the user, and returns `{ user, token }`.
    - `login`: Finds user with `+password`, verifies password, and returns `{ user, token }`.
    - `me`: Returns `req.user.toPublicJSON()`.
- **Items**:
  - `server/routes/itemRoutes.js` maps:
    - `GET /` (`getItems`)
    - `GET /my-listings` (`getMyListings`, protected)
    - `POST /` (`createItem`, protected + image upload)
    - `POST /:id/claims` (`submitClaim`, protected)
    - `GET /:id/claims` (`getItemClaims`, protected, owner-only)
    - `GET /:id` (`getItem`)
    - `PUT /:id` (`updateItem`, protected + optional image upload)
    - `DELETE /:id` (`deleteItem`, protected)
    - `PATCH /:id/resolve` (`resolveItem`, protected)
  - `server/controllers/itemController.js`:
    - `getItems` / `getItem` / `getMyListings`: Read listings.
    - `createItem`: Uploads image if provided, creates item in MongoDB, and rolls back the uploaded file if DB creation fails.
    - `updateItem`: Verifies ownership (`getOwnedItem`), blocks edits to `RESOLVED` items (`400`), supports replacing the image or removing it (`removeImage: true`), merges partial `location` fields, saves, and deletes the old image file if replaced/removed.
    - `deleteItem`: Verifies ownership, deletes the item, deletes all associated claims (`Claim.deleteMany`), and removes the image file from disk.
    - `resolveItem`: Verifies ownership, sets `status = 'RESOLVED'`, populates `createdBy` (`name`), and automatically marks all `PENDING` claims on that item as `DECLINED`.
  - `server/services/itemService.js`:
    - `escapeRegex(value)`: Escapes regex special characters to prevent ReDoS/regex errors in search queries.
    - `listItems(params)`: Builds MongoDB filter for `type`, `category`, `status`, `city`, `area`, and `search`, paginates (`page`, `limit` up to 40), sorts (`newest` / `oldest`), and returns `{ items, pagination }`.
    - `getItemById(id)`: Fetches a single item with `createdBy` populated (`name` only, never `email`).
    - `getOwnedItem(id, userId)`: Fetches an item and throws `403` if `createdBy` does not match `userId`.
  - `server/services/imageService.js`:
    - `uploadImage(buffer, mimeType, request)`: Generates a UUID filename (`<uuid>.<ext>`), writes the buffer to `server/uploads/` with `{ flag: 'wx' }`, and returns `{ imageUrl, imageFilename }`.
    - `removeImage(imageFilename)`: Validates the filename against a strict UUID regex (preventing path traversal) and unlinks it from disk.
- **Claims**:
  - `server/routes/claimRoutes.js`: Protects all routes with `requireAuth`, mapping `GET /received`, `GET /sent`, and `PATCH /:id`.
  - `server/controllers/claimController.js`: `submitClaim`, `getItemClaims`, `receivedClaims`, `sentClaims`, and `changeClaimStatus`.
  - `server/services/claimService.js`:
    - `createClaim(itemId, userId, values)`: Rejects missing items (`404`), resolved items (`409`), and claims on your own listing (`403`).
    - `listReceivedClaims(userId)`: Finds all item IDs owned by `userId` and returns their claims with claimant `name` and item summary.
    - `listItemClaims(itemId, ownerId)`: Verifies item ownership (`403`) and returns claims for that specific listing.
    - `listSentClaims(userId)`: Returns claims submitted by `userId` with item summary.
    - `updateClaimStatus(claimId, ownerId, status)`: Verifies claim & item exist, checks ownership (`403`), ensures claim is still `PENDING` (`409`), and if accepting, atomically sets `acceptedClaim` on the `Item` using `findOneAndUpdate({ _id, status: 'OPEN', acceptedClaim: null })` so two claims can never be accepted simultaneously.

### Utilities, Scripts & Tests

- **`server/utils/ApiError.js`**: Custom `Error` subclass carrying `statusCode` and optional `details`.
- **`server/utils/generateToken.js`**: Signs a JWT containing `{ sub: userId }` with `JWT_SECRET`, `JWT_EXPIRES_IN`, `issuer`, and `audience`.
- **`server/scripts/seed-demo.js`**: Connects to MongoDB, creates 2 demo accounts (`aarav.demo@findit.local` and `mira.demo@findit.local`), copies 4 sample images from `server/assets/` into `server/uploads/`, and upserts 4 sample listings.
- **`server/app.test.js`**: 8 integration tests using `node:test`, `supertest`, and an in-memory `mongodb-memory-server` database covering registration/login, auth protection, CRUD & search/filter/pagination, local image upload/replace/remove/delete, future-date rejection & resolve, and private claim rules.

---

## 5. Frontend (`client/`) — File-by-File Breakdown

### Entry Points & Routing

- **`client/index.html`**: HTML shell loading `/main.jsx`.
- **`client/main.jsx`**: Mounts React inside `<BrowserRouter>`, `<ToastProvider>`, and `<AuthProvider>`.
- **`client/App.jsx`**: Defines all routes inside `<Layout>`:
  - Public routes: `/`, `/browse`, `/items/:id`, `/login`, `/register`, `*` (`NotFound`).
  - Protected routes (wrapped in `<ProtectedRoute>`): `/report/:type`, `/items/:id/edit`, `/dashboard`.
  - Redirect: `/report` → `/report/lost`.

### API & State Modules

- **`client/api.js`**: Creates the Axios instance (`VITE_API_URL` or `http://localhost:5000/api`), attaches the JWT on every request, clears expired tokens on `401` responses, and exports `errorMessage(error, fallback)` to extract user-friendly error text.
- **`client/auth.jsx`**:
  - `AuthProvider`: Restores the session on page load via `GET /auth/me`, listens for `findit:unauthorized`, and exposes `{ user, loading, isAuthenticated, login, register, logout }`.
  - `useAuth()`: Hook to access auth state anywhere in the app.
- **`client/items.js`**: Thin API wrappers: `listItems`, `getItem`, `createItem`, `updateItem`, `deleteItem`, `resolveItem`, `listMyItems`.
- **`client/claims.js`**: Thin API wrappers: `submitClaim`, `getItemClaims`, `getReceivedClaims`, `getSentClaims`, `updateClaim`.

### Reusable UI & Layout

- **`client/layout.jsx`**:
  - `Layout`: Sticky navigation bar (desktop links, user profile dropdown, responsive mobile drawer), `<Outlet />` for the active page, and footer.
  - `ProtectedRoute`: Shows a loading message while checking the session, then renders `<Outlet />` if signed in or redirects to `/login` preserving the intended destination in `location.state.from`.
- **`client/ui.jsx`**:
  - `ToastProvider` & `useToast`: Global notification banner with auto-dismiss timer management (`useRef` clears previous timers).
  - `Button`, `Input`, `Loading`, `EmptyState`: Shared accessible UI primitives styled with Tailwind.
- **`client/item-ui.jsx`**:
  - `TypeBadge`: Displays `LOST` (amber), `FOUND` (emerald), or `Resolved` (slate) status pill.
  - `ItemCard` & `ItemGrid`: Responsive card grid showing photo/placeholder, badge, category, date, title, and location.
  - `formatDate(date)`: Formats ISO dates into readable strings.

### Pages (`client/pages.jsx` & `client/auth-pages.jsx`)

- **`client/auth-pages.jsx`**:
  - `Login`: Email/password sign-in form with redirect back to the previous protected page or `/dashboard`.
  - `Register`: Account creation form with client-side password confirmation and length checks.
- **`client/pages.jsx`**:
  - `getTodayLocalDate()`: Computes today's `YYYY-MM-DD` date in the user's local timezone.
  - `Home`: Hero search bar, quick Lost/Found action cards, 4 most recent open listings, category pills, and 3-step "How FindIt works" section.
  - `BrowseItems`: URL-synced search and filter bar (`search`, `type`, `category`, `city`, `area`, `status`, `sort`, `page`) so filtered views can be bookmarked or shared.
  - `ClaimForm`: Private possible-match submission form (redirects guests to `/login` if not signed in).
  - `ItemDetails`: Full listing view. Shows owner actions (Edit if open, View possible matches modal with `Escape`/backdrop close, Delete, Mark resolved), or for non-owners shows either their existing match status card (`myClaim`) or the `ClaimForm` if the listing is open.
  - `ReportItem`: Shared create/edit form for lost and found items with `FormData` upload, client-side image type/size validation, `blob:` URL cleanup, and **Remove photo** support when editing.
  - `Dashboard`: Personal workspace with summary stat cards and 3 tabs: **My listings** (edit/delete/resolve), **Claims received** (with pending count badge, All/Pending filter, and Accept/Decline actions), and **Claims submitted** (status tracking).
  - `NotFound`: Friendly 404 page.

### Styling, Build & Frontend Tests

- **`client/index.css` & `client/tailwind.config.js`**: Custom color palette (`ink`, `muted`, `paper`, `line`, `findit`), card shadow, and utility classes (`.page-shell`, `.panel`, `.field`, `.eyebrow`).
- **`client/vite.config.js` & `client/test-setup.js`**: Configures Vite and Vitest (`jsdom` environment + Testing Library cleanup).
- **`client/App.test.jsx`**: 4 automated UI tests verifying Home rendering with mocked API data, unauthenticated redirect from `/dashboard` to `/login`, registration password-mismatch validation, and `TypeBadge`/`ItemCard` rendering.

---

## 6. Key Design Decisions (For Explaining the Project)

1. **Why separate Routes, Controllers, Services, and Models?**
   - Routes only define URLs and middleware; Controllers handle HTTP input/output; Services hold business rules (like preventing duplicate or post-resolution claims); Models define data shape and indexes. This keeps each file small, testable, and easy to maintain.
2. **Why keep claims private?**
   - Publishing personal phone numbers or emails on lost/found posts invites spam. Instead, claimants submit a private note (`Claim`), and only the listing owner can view and accept/decline it.
3. **How is race-condition safety handled when accepting a claim?**
   - `updateClaimStatus` uses an atomic MongoDB `Item.findOneAndUpdate({ _id, status: 'OPEN', acceptedClaim: null }, { $set: { acceptedClaim: claim._id } })`. Even if two requests arrive at the same millisecond, only one can succeed; the other receives `409 Conflict`.
4. **How are image uploads secured?**
   - Multer limits uploads to 1 file and `5 MB` in memory, `validateUploadedImage` checks the binary magic bytes (not just the file extension), and `imageService` saves files under a random UUID filename so user-supplied filenames never touch the filesystem.
