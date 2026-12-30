# Bechedaw.com — Community Marketplace

A full-stack community marketplace built with **Next.js (App Router), Express.js, MongoDB, Better Auth, and Gemini AI**.

Bechedaw.com enables buyers to discover and order listings, sellers to manage their inventory and drafts, and administrators to oversee users, orders, and refunds.

## Live Demo

- **Production URL:** https://bechedaw-client-dun.vercel.app
- **Frontend (Local):** http://localhost:3000
- **Backend / Auth Base (Local):** http://localhost:5000

## Key Features

### 1. Marketplace & Product Discovery
- Browse active marketplace listings.
- View detailed listing information.
- Filter listings by category, condition, and location.
- Responsive listing cards and marketplace interface.

### 2. Role-Based Dashboards
Dedicated dashboards for three different user roles:

- **Buyer Dashboard:** `/dashboard/user`
- **Seller Dashboard:** `/dashboard/seller`
- **Admin Dashboard:** `/dashboard/admin`

Each dashboard provides role-specific features and functionality.

### 3. Seller Inventory & Draft Management
- Create and manage marketplace listings.
- Track available stock and inventory.
- Manage listing statuses such as draft, pending, and active.
- View listing status distributions.
- Generate AI-assisted listing drafts using Gemini AI.

### 4. Admin Order Management
- Search orders by order ID, buyer, seller, or item.
- Filter orders by order status and payment status.
- Filter orders using a date range (From / To).
- Inspect raw order payloads.
- Manage orders and process refunds.

### 5. AI-Powered Shopping Assistant
- Persistent floating AI assistant available across the application.
- Accessible through the `GlobalAssistantLauncher` component.
- Authentication-aware access using Better Auth's `useSession()`.
- Backend JWT verification through `verifyJWT`.
- Supports Bangla and English conversations.
- Understands user budgets in Bangla and English.
- Provides relevance-filtered product recommendations.
- Automatically scrolls to the latest chat messages.

### 6. Authentication & Notifications
- Secure authentication using Better Auth.
- Role-based route protection using `AuthGuard`.
- Session-aware application access.
- Toast notifications for user feedback.
- Session cleanup during logout.

## Test Credentials

The following are placeholder credentials. Replace them with your actual seeded staging or demo accounts before sharing publicly.

| Role | Email | Password | Dashboard |
|---|---|---|---|
| Admin | admin@gmail.com | Admin@1234 | `/dashboard/admin` |
| Seller | seller@bechedaw.com | Seller@1234 | `/dashboard/seller` |
| Buyer | buyer@bechedaw.com | Buyer@1234 | `/dashboard/user` |

**Security Note:** Never publish real production credentials in a public repository. Use dedicated demo accounts for testing.

## Technology Stack

### Frontend
- **Next.js** — React framework with App Router.
- **React** — UI development and component-based architecture.
- **React DOM** — Rendering React components.
- **Better Auth** — Client-side authentication integration.
- **Lucide React** — Icon library.

### Backend
- **Node.js** — JavaScript runtime.
- **Express.js** — REST API development.
- **MongoDB** — NoSQL database.
- **Mongoose** — MongoDB object modeling.
- **Better Auth** — Authentication and session management.
- **@google/genai** — Gemini AI integration for listing drafts and shopping assistant responses.

## NPM Packages Used

### Frontend Dependencies

| Package | Purpose |
|---|---|
| `next` | React framework and App Router |
| `react` | UI component development |
| `react-dom` | React DOM rendering |
| `better-auth` | Authentication SDK |
| `lucide-react` | Icons |

### Backend Dependencies

| Package | Purpose |
|---|---|
| `express` | Backend API and routing |
| `mongoose` | MongoDB ODM |
| `@google/genai` | Gemini AI integration |

## Local Development Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB database
- Gemini API key

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd <your-project-folder>
```

### 2. Setup Backend

Navigate to your backend directory:

```bash
cd bechedaw-server
npm install
```

Configure your backend environment variables in `.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000

CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000

GEMINI_API_KEY=your_gemini_api_key

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

Start the backend server:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal and navigate to your frontend directory:

```bash
cd bechedaw-client
npm install
```

Configure the frontend `.env.local` file:

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:5000
```

Add any other environment variables required by your Better Auth or frontend configuration.

Start the frontend development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

## Project Highlights

- Full-stack marketplace architecture.
- Role-based access control for buyers, sellers, and administrators.
- Secure authentication and JWT-protected API endpoints.
- Inventory and order management.
- Stripe payment and refund integration.
- Gemini AI-powered shopping assistant and listing generation.
- Responsive user interface.
- Modular backend architecture using routes, controllers, models, and middleware.

## Author

**Tazbir Khan Prince**

Aspiring Full-Stack Web Developer

---

**Bechedaw.com — Buy, Sell & Discover in Your Community.**