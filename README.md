# Team Project 34 - Grupo 34 Restaurant System

Full-stack restaurant ordering and management system with authentication, menu browsing, and order tracking.

> **Note**: Please do not remove the default topics or project members list as required by the lecturer.

---

## Project Overview

**Grupo 34** is a modern restaurant web application that allows customers to browse menus, place orders, and manage their profiles. The system includes role-based authentication for customers, front-of-house staff, back-of-house staff, managers, and admins.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Django 6.0.1 + Django REST Framework 3.16.1 |
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| **Database** | SQLite |
| **Auth** | Token-based authentication |
| **UI** | Radix UI + shadcn/ui |
| **3D** | Three.js + React Three Fiber |

---

## Quick Start

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py loaddata data.json
python manage.py createsuperuser
python manage.py runserver
```
Backend runs at: `http://127.0.0.1:8000/`

### Frontend Setup
```bash
cd frontend
bun install
bun dev
```
Frontend runs at: `http://localhost:3000/`

---

## Features

### Authentication
- User sign up with email verification
- Login with token-based authentication
- Forgot/reset password flow
- Email verification (emails print to Django terminal)
- Role-based access control

### Menu System
- Public menu browsing (no login required)
- Dynamic menu fetching from backend API
- Category and allergen filtering
- Dietary info (vegetarian, vegan, gluten-free)

### Shopping & Orders
- Add items to basket
- Persistent basket (localStorage)
- Order confirmation with tax calculation
- Order status tracking

### User Profile
- Edit profile (name, email)
- View basket and order history
- Tabbed interface

---

## API Endpoints Summary

**Base URL**: `http://127.0.0.1:8000/api/`

### Authentication
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/login/` | POST | Login with username/password |
| `/forgot-password/` | POST | Request password reset |
| `/reset-password/` | POST | Reset password with token |

### Users
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/users/` | POST | Sign up (public) |
| `/users/me/` | GET | Get current user |
| `/users/verify_email/` | POST | Verify email |
| `/users/change_password/` | POST | Change password |

### Menu (Public Read)
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/menu-items/` | GET | List all menu items |
| `/categories/` | GET | List categories |
| `/allergens/` | GET | List allergens |

### Orders (Auth Required)
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/orders/` | GET/POST | List/create orders |
| `/orders/{id}/` | GET/PATCH | Get/update order |
| `/orders/{id}/{[confirm, bump, deliver]}/` | POST | Update order status |

**Full API documentation**: [backend/README.md](backend/README.md)

---

## Database Schema

```
Category (1) ──→ (Many) MenuItem (Many) ──→ (Many) Order
                           │
                           │ (Many to Many)
                           ↓
                        Allergen

User
├── role: customer | foh | boh | manager | admin
├── email_verified
├── verification_token
└── password_reset_token
```

---

## User Roles

| Role | Description |
|------|-------------|
| **customer** | Browse menu, place orders, view profile |
| **foh** | Front of House - view/update orders |
| **boh** | Back of House - view orders, mark ready |
| **manager** | Manage menu items, view all orders |
| **admin** | Full access |

---

## Project Structure

```
TeamProject34/
├── backend/
│   ├── base/              # Main Django app
│   │   ├── models.py      # Database models
│   │   ├── views.py       # API endpoints
│   │   ├── serializers.py # DRF serializers
│   │   └── urls.py        # URL routing
│   ├── core/              # Django settings
│   └── media/             # Uploaded images
│
└── frontend/
    ├── app/               # Next.js pages
    │   ├── auth/          # Authentication pages
    │   ├── profile/       # User profile
    │   └── menu-page/     # Menu browsing
    ├── components/        # React components
    └── contexts/          # React contexts
```

---

## Menu Item Format

```json
{
  "id": 1,
  "name": "Cheeseburger",
  "price": "12.50",
  "category": {"id": 1, "name": "Mains"},
  "image": "http://localhost:8000/media/menu_images/burger.jpg",
  "allergens": [{"id": 1, "name": "Gluten"}, {"id": 2, "name": "Dairy"}],
  "calories": 850,
  "is_vegetarian": false,
  "is_vegan": false,
  "is_gluten_free": false
}
```

---

## Design System

| Element | Color |
|---------|-------|
| **Primary (Orange)** | `#C65D34` |
| **Accent (Purple)** | `#39204f` |

---

## Documentation

- **[Backend API Documentation](backend/README.md)** - Full endpoint reference, schema, examples
- **[Frontend Documentation](frontend/README.md)** - Components, routes, setup guide

---

## Admin Access

**Django Admin**: `http://127.0.0.1:8000/admin/`

Use superuser credentials to manage users, menu items, categories, and orders.

---

## Development Commands

### Backend
```bash
python manage.py makemigrations  # Create migrations
python manage.py migrate         # Apply migrations
python manage.py runserver       # Start server
```

### Frontend
```bash
bun dev           # Development server
bun run typecheck # TypeScript validation
bun run build     # Production build
```

---

## Contributors

**Team Project Group 34**
