# TaskPortal

A production-ready full-stack task management application built with **Next.js 14 App Router**, featuring JWT authentication, MongoDB persistence, and a polished SaaS-style dashboard UI.

---

## ✨ Features

- **Authentication**: Register, Login, JWT-based sessions
- **Task Management**: Create, view, filter, and toggle tasks
- **Protected Routes**: Middleware + client-side auth guards
- **Modern UI**: Linear/Notion-inspired dark dashboard

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | TailwindCSS |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| State / Data | TanStack Query v5 |
| Icons | Lucide React |

---

## 📁 Project Structure

```
taskportal/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── register/route.ts   # POST /api/auth/register
│   │   │   └── login/route.ts      # POST /api/auth/login
│   │   └── tasks/
│   │       ├── route.ts            # GET + POST /api/tasks
│   │       └── [id]/toggle/
│   │           └── route.ts        # PATCH /api/tasks/:id/toggle
│   ├── dashboard/
│   │   ├── layout.tsx              # AuthProvider + AuthGuard wrapper
│   │   └── page.tsx                # Main dashboard UI
│   ├── login/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx                  # Root layout with TanStack Query
│   └── page.tsx                    # Redirect → /login
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── StatusBadge.tsx
│   ├── AuthContext.tsx             # Auth state + useAuth() hook
│   ├── AuthGuard.tsx               # Client-side route protection
│   ├── CreateTaskForm.tsx          # Task creation form
│   ├── Navbar.tsx
│   ├── Providers.tsx               # TanStack Query provider
│   └── TaskList.tsx                # Task list with filter tabs
├── lib/
│   ├── api.ts                      # Frontend API client functions
│   ├── apiResponse.ts              # Consistent API response helpers
│   ├── getAuthUser.ts              # Extract user from JWT in requests
│   ├── jwt.ts                      # signToken / verifyToken
│   ├── mongodb.ts                  # Mongoose singleton connection
│   └── types.ts                    # Shared TypeScript types
├── middleware.ts                   # Edge middleware for route protection
├── models/
│   ├── Task.ts                     # Mongoose Task schema
│   └── User.ts                     # Mongoose User schema
├── .env.example
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🚀 Getting Started

### 1. Clone and Install

```bash
git clone <repo-url>
cd taskportal
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
```

Fill in `.env`:

```env
# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/taskportal

# JWT secret — use a long random string in production
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

> For production, use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) for a hosted database.
> Generate a secure JWT secret with: `openssl rand -base64 32`

### 3. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 4. Build for Production

```bash
npm run build
npm start
```

---

## 🔌 API Design

All API routes live under `app/api/` and follow REST conventions.

### Authentication Routes

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{ email, password }` | Create a new user account |
| POST | `/api/auth/login` | `{ email, password }` | Authenticate and receive a JWT |

**Response format** (consistent across all routes):
```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": "message" }
```

**Auth response includes a JWT token:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": "...", "email": "user@example.com" }
  }
}
```

### Task Routes (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Query Params | Description |
|--------|----------|------|-------------|
| GET | `/api/tasks` | — | Fetch all tasks |
| GET | `/api/tasks` | `?status=pending` | Fetch pending tasks |
| GET | `/api/tasks` | `?status=completed` | Fetch completed tasks |
| POST | `/api/tasks` | — | Create a new task |
| PATCH | `/api/tasks/:id/toggle` | — | Toggle task Pending ↔ Completed |

### Authentication Flow

```
User registers/logs in
  → Receives JWT token
    → Token stored in localStorage
      → Sent as "Authorization: Bearer <token>" header
        → getAuthUser() validates JWT per request
          → Returns userId scoped to the correct user's data
```

---

## 🗃 Database Schema

### User
```typescript
{
  email: string      // unique, lowercase
  password: string   // bcrypt hash (never plaintext)
  createdAt: Date
}
```

### Task
```typescript
{
  title: string         // required, max 200 chars
  description?: string  // optional, max 1000 chars
  status: "Pending" | "Completed"
  userId: ObjectId      // references User._id
  createdAt: Date
  updatedAt: Date       // auto-updated by Mongoose timestamps
}
```

---

## ⚡ State Management (TanStack Query)

TanStack Query handles all **server state** — data that lives on the backend (tasks).

### Key Concepts Used

**Query Keys**: Act as cache identifiers. `['tasks', 'all']` and `['tasks', 'pending']` are separate cache entries, so switching filter tabs auto-fetches the right data.

```typescript
// Switching the filter triggers a new fetch automatically
useQuery({
  queryKey: ['tasks', activeFilter], // key changes → new fetch
  queryFn: () => fetchTasks(activeFilter === 'all' ? undefined : activeFilter),
})
```

**Mutations + Cache Invalidation**: When a task is created or toggled, we invalidate all task queries so every filter tab shows fresh data.

```typescript
const { mutate } = useMutation({
  mutationFn: createTask,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] }) // refetch all task queries
  },
})
```

**Configuration**: Set in `components/Providers.tsx`:
- `staleTime: 30_000` — data is considered fresh for 30 seconds (avoids unnecessary refetches)
- `retry: 1` — retry failed requests once before showing an error
- `refetchOnWindowFocus: false` — disabled in development for less noise

---

## 🔒 Route Protection

Two layers of protection:

1. **Edge Middleware** (`middleware.ts`): Runs at the CDN edge before the page renders. Checks for a `session_active` cookie and redirects unauthenticated users from `/dashboard` to `/login`.

2. **Client-side AuthGuard** (`components/AuthGuard.tsx`): After hydration, checks the actual JWT token from `localStorage`. If missing or expired, redirects to `/login`. This is the definitive security check since cookies can be manipulated client-side.

---

## 🎨 UI Design Decisions

- **Dark theme** with `#0a0a0f` base — similar to Linear/Vercel
- **Glass morphism cards** with subtle `backdrop-blur` and low-opacity borders
- **Indigo accent** (`#6366f1`) for interactive elements with glow shadows
- **Amber/Emerald** status colors for Pending/Completed
- **Geist font** (Next.js default) for clean, modern typography
- **Micro-animations**: `animate-fade-in`, `animate-slide-up` via Tailwind keyframes
- **Responsive**: Single column on mobile, 2-column grid on desktop

---

## 🤖 AI Prompts Used

This project was built with the following AI-assisted workflow:

1. **Architecture planning**: "Design a full-stack Next.js 14 task management app with JWT auth and MongoDB using App Router"
2. **API routes**: "Write a secure JWT authentication API route for Next.js App Router with bcrypt password hashing"
3. **Mongoose models**: "Create TypeScript Mongoose schemas for User and Task with proper typing and hot-reload safety"
4. **TanStack Query**: "Implement useQuery and useMutation for task CRUD with cache invalidation on mutation success"
5. **UI components**: "Build a production-grade dark SaaS dashboard UI inspired by Linear and Vercel using TailwindCSS"
6. **Middleware**: "Implement Next.js edge middleware for protecting dashboard routes using JWT cookies"

---

## 📝 Key Interview Talking Points

- **Singleton MongoDB connection**: Uses `global.mongooseCache` to prevent multiple connections during Next.js hot reloads
- **JWT security**: Token payload contains only `userId` + `email` — minimal surface area
- **Ownership validation**: Task toggle verifies `userId` matches before updating — prevents IDOR attacks
- **TanStack Query keys**: Filter tabs use the status as part of the query key, enabling per-filter caching
- **Two-layer auth**: Edge middleware + client AuthGuard prevents both server-side and client-side unauthorized access
- **Generic error messages**: Login returns "Invalid email or password" for both wrong email and wrong password to prevent user enumeration
# Task
