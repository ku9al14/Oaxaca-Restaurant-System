# Frontend - Grupo 34 Restaurant System

Next.js 16 application for restaurant ordering system with authentication, menu browsing, and order management.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **React**: 19.2.3
- **TypeScript**: 5.x
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI + shadcn/ui patterns
- **Forms**: react-hook-form + Zod validation
- **State**: React Context (BasketContext)
- **Icons**: lucide-react
- **Notifications**: Sonner toast
- **3D Graphics**: Three.js + React Three Fiber

---

## Setup & Installation

### 1. Install Dependencies
```bash
bun install
# or
npm install
```

### 2. Run Development Server
```bash
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 3. Build for Production
```bash
bun run build
bun start
```

---

## Project Structure

```
frontend/
├── app/
│   ├── auth/
│   │   ├── login/              # Login page
│   │   ├── signup/             # Sign up page
│   │   ├── verify-email/       # Email verification
│   │   ├── forgot-password/    # Forgot password
│   │   └── reset-password/     # Reset password
│   ├── menu-page/              # Menu browsing
│   ├── menu/[id]/              # Individual menu item
│   ├── profile/                # User profile with tabs
│   ├── order-confirmation/     # Order confirmation
│   ├── page.tsx                # Landing page
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles + design tokens
│
├── components/
│   ├── ui/                     # Reusable UI components (shadcn/ui)
│   ├── basket/                 # Basket drawer + button
│   ├── landing/                # Landing page sections
│   ├── profile/                # Profile components
│   ├── header.tsx              # Navigation header
│   └── footer.tsx              # Footer
│
├── contexts/
│   └── BasketContext.tsx       # Shopping basket state
│
└── types/
    └── menu.ts                 # TypeScript types
```

---

## Features

### Authentication System
- **Login** (`/auth/login`)
- **Sign Up** (`/auth/signup`) - Sends verification email to Django terminal
- **Email Verification** (`/auth/verify-email?token=...`)
- **Forgot Password** (`/auth/forgot-password`)
- **Reset Password** (`/auth/reset-password?token=...`)

### Landing Page (`/`)
- Hero section with 3D animation
- Dynamic menu preview (fetches from API)
- Gallery section
- Contact information

### Menu System
- **Menu Page** (`/menu-page`) - Browse all items with filtering
- **Menu Item Detail** (`/menu/[id]`) - Detailed view with allergen info
- **Dynamic data** from backend API

### Shopping Basket
- **BasketContext** - Global state management
- **BasketDrawer** - Slide-out drawer (bottom on mobile, side on desktop)
- Persistent in localStorage
- Add/remove items, adjust quantities
- Real-time total calculation

### Profile Page (`/profile`)
- **Tabs system**: Basket | Orders
- **Edit mode** - Update first name, last name, email
- **Live basket** - Shows items from BasketContext
- **Orders history** - View past orders with status
- **Logout** button

### Order Confirmation (`/order-confirmation`)
- Order summary with items and prices
- Tax calculation (10%)
- Estimated preparation time
- Auto-clears basket after order

---

## Design System

### Color Palette
```css
/* Primary (Orange) */
--primary: #C65D34;

/* Accent (Purple) */
--accent: #39204f;
--foreground: #39204f;

/* Backgrounds */
--background: #fafafa;
--muted: #f1f1f1;

/* Destructive/Error */
--destructive: #dc2626;
```

### Typography
- **Headings**: `font-serif` (Playfair Display)
- **Body**: `font-sans` (Inter)

### Components
All UI components follow shadcn/ui patterns with Radix UI primitives:
- Button, Card, Input, Label
- Dialog, Drawer, Tabs
- Form validation with Zod schemas

---

## API Integration

### Base URL
```typescript
const API_URL = 'http://127.0.0.1:8000/api'
```

### Authentication
Token stored in `localStorage`:
```typescript
const token = localStorage.getItem('auth_token')

fetch(`${API_URL}/endpoint/`, {
  headers: {
    'Authorization': `Token ${token}`
  }
})
```

### User Data
```typescript
const user = JSON.parse(localStorage.getItem('user') || '{}')
```

---

## Key Components

### BasketContext
```typescript
const {
  items,           // BasketItem[]
  addItem,         // (item: MenuItem, quantity: number) => void
  removeItem,      // (itemId: number) => void
  updateQuantity,  // (itemId: number, quantity: number) => void
  clearBasket,     // () => void
  totalPrice,      // number
  itemCount        // number
} = useBasket()
```

### BasketDrawer
- Mobile: Bottom sheet (vaul library)
- Desktop: Side panel
- Shows all items with images
- Quantity controls (+/-)
- Checkout button → `/order-confirmation`

### Header
- Logo + navigation links
- Basket button with item count badge
- Profile link (if logged in)
- Mobile hamburger menu

---

## Routes

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/` | Landing page | No |
| `/auth/login` | Login page | No |
| `/auth/signup` | Sign up page | No |
| `/auth/verify-email` | Email verification | No |
| `/auth/forgot-password` | Forgot password | No |
| `/auth/reset-password` | Reset password | No |
| `/menu-page` | Browse menu | No |
| `/menu/[id]` | Menu item detail | No |
| `/profile` | User profile | Yes |
| `/order-confirmation` | Order confirmation | Yes |

---

## Scripts

```bash
# Development
bun dev

# Type checking
bun run typecheck

# Linting
bun run lint

# Build
bun run build

# Production
bun start
```

---

## Environment Variables

Create `.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

*Note: Currently API URL is hardcoded in components. Update to use environment variable for production.*

---

## Development Notes

### To-Do for Production
- [ ] Extract hardcoded `http://127.0.0.1:8000` to environment variable
- [ ] Replace mock orders with real API calls
- [ ] Add loading/error states for all API calls
- [ ] Implement proper order creation endpoint
- [ ] Add authentication guards for protected routes
- [ ] Optimize images (use Next.js Image component)
- [ ] Add proper error boundaries

### Known Issues
- Green colors hardcoded in verify-email and reset-password pages (should use theme colors)
- `CATEGORY_IMAGES` duplicated in BasketDrawer and menu.tsx
- BasketDrawer doesn't handle `/media` prefix for backend images consistently
