# Backend API - Grupo 34 Restaurant System

Django REST Framework API for managing restaurant operations, menu items, orders, and user authentication....

## Tech Stack

- **Framework**: Django 6.0.1 + Django REST Framework 3.16.1
- **Database**: SQLite (default)
- **Authentication**: Token-based authentication
- **Email**: Console backend (prints to terminal)

---

## Setup & Installation

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run Migrations
```bash
python manage.py migrate
```

### 3. Load Sample Data
```bash
python manage.py loaddata data.json
```

### 4. Create Superuser (Admin)
```bash
python manage.py createsuperuser
```

### 5. Run Development Server
```bash
python manage.py runserver
```

The API will be available at `http://127.0.0.1:8000/api/`

---

## Database Schema

```
┌─────────────────────┐
│     Category        │
├─────────────────────┤
│ id (PK)             │
│ name                │
└─────────────────────┘
         │
         │ (1:Many)
         ↓
┌─────────────────────┐        ┌─────────────────────┐
│     MenuItem        │────────│     Allergen        │
├─────────────────────┤ (M:M)  ├─────────────────────┤
│ id (PK)             │        │ id (PK)             │
│ name                │        │ name                │
│ description         │        └─────────────────────┘
│ price               │
│ category_id (FK)    │
│ image               │
│ calories            │
│ is_vegetarian       │
│ is_vegan            │
│ is_gluten_free      │
└─────────────────────┘
         │
         │ (M:M)
         ↓
┌─────────────────────┐
│       Order         │
├─────────────────────┤
│ id (PK)             │
│ table_number        │
│ status              │ ← ['pending', 'ready', 'delivered']
│ created_at          │
│ total_price         │
└─────────────────────┘


┌─────────────────────┐
│        User         │
├─────────────────────┤
│ id (PK)             │
│ username (unique)   │
│ email (unique)      │
│ password (hashed)   │
│ first_name          │
│ last_name           │
│ role                │ ← ['customer', 'foh', 'boh', 'manager', 'admin']
│ email_verified      │
│ verification_token  │
│ password_reset_token│
│ is_staff            │
│ is_active           │
│ date_joined         │
└─────────────────────┘
```

---

## API Endpoints

**Base URL**: `http://127.0.0.1:8000/api/`

### 🔐 Authentication

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/login/` | POST | No | Login with username/password |
| `/forgot-password/` | POST | No | Request password reset email |
| `/reset-password/` | POST | No | Reset password with token |

**Login Request:**
```json
POST /api/login/
{
  "username": "john",
  "password": "password123"
}
```

**Login Response:**
```json
{
  "token": "9944b09199c62bcf9418ad846dd0e4bbdfc6ee4b",
  "user": {
    "id": 1,
    "username": "john",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "customer",
    "email_verified": true
  }
}
```

### 👤 Users

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/users/` | GET | Yes | List all users |
| `/users/` | POST | No | Sign up (sends verification email) |
| `/users/{id}/` | GET | Yes | Get user details |
| `/users/{id}/` | PATCH | Yes | Update user (own profile or admin) |
| `/users/{id}/` | DELETE | Admin | Delete user |
| `/users/me/` | GET | Yes | Get current user profile |
| `/users/verify_email/` | POST | No | Verify email with token |
| `/users/change_password/` | POST | Yes | Change password |

**Query Parameters:**
- `?role=customer` - Filter users by role
- `?search=john` - Search by username, email, or name

**Sign Up Request:**
```json
POST /api/users/
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "SecurePass123",
  "password_confirm": "SecurePass123",
  "first_name": "John",
  "last_name": "Doe",
  "role": "customer"
}
```

**Roles:** `customer`, `foh` (Front of House), `boh` (Back of House), `manager`, `admin`

### 🍽️ Menu Items (Public Read)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/menu-items/` | GET | No | List all menu items |
| `/menu-items/{id}/` | GET | No | Get menu item details |
| `/menu-items/` | POST | Yes | Create menu item |
| `/menu-items/{id}/` | PATCH | Yes | Update menu item |
| `/menu-items/{id}/` | DELETE | Yes | Delete menu item |

**Menu Item Format:**
```json
{
  "id": 1,
  "name": "Cheeseburger",
  "description": "Juicy beef patty with cheddar cheese",
  "price": "12.50",
  "category": {
    "id": 1,
    "name": "Mains"
  },
  "image": "http://127.0.0.1:8000/media/menu_images/burger.jpg",
  "calories": 850,
  "is_vegetarian": false,
  "is_vegan": false,
  "is_gluten_free": false,
  "allergens": [
    {"id": 1, "name": "Gluten"},
    {"id": 2, "name": "Dairy"}
  ]
}
```

### 📁 Categories (Public Read)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/categories/` | GET | No | List all categories |
| `/categories/{id}/` | GET | No | Get category details |
| `/categories/` | POST | Yes | Create category |
| `/categories/{id}/` | PATCH | Yes | Update category |
| `/categories/{id}/` | DELETE | Yes | Delete category |

### 🥜 Allergens (Public Read)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/allergens/` | GET | No | List all allergens |
| `/allergens/{id}/` | GET | No | Get allergen details |
| `/allergens/` | POST | Yes | Create allergen |
| `/allergens/{id}/` | PATCH | Yes | Update allergen |
| `/allergens/{id}/` | DELETE | Yes | Delete allergen |

### 📦 Orders (Auth Required)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/orders/` | GET | Yes | List all orders |
| `/orders/` | POST | Yes | Create order |
| `/orders/{id}/` | GET | Yes | Get order details |
| `/orders/{id}/` | PATCH | Yes | Update order details |
| `/orders/{id}/` | DELETE | Yes | Delete order |
| `/orders/{id}/confirm/` | POST | Yes | Change order status from 'pending' to 'preparing' |
| `/orders/{id}/bump/` | POST | Yes | Change order status from 'preparing' to 'ready' |
| `/orders/{id}/deliver/` | POST | Yes | Change order status from 'ready' to 'delivered' |

**Order Format:**
```json
{
  "id": 1,
  "table_number": 5,
  "status": "pending",
  "created_at": "2026-02-04T10:30:00Z",
  "total_price": "45.50",
  "items": [1, 3, 5]
}
```

**Order Status:** `pending`, `ready`, `delivered`

---

## Authentication

All authenticated endpoints require a token in the request header:

```
Authorization: Token 9944b09199c62bcf9418ad846dd0e4bbdfc6ee4b
```

**Get Token:**
1. Sign up → `POST /api/users/`
2. Login → `POST /api/login/`

---

## Email System

Emails are printed to the **Django terminal** (console backend):

- **Sign Up** → Email verification link
- **Forgot Password** → Password reset link

All emails sent from: `Grupo 34 <noreply@grupo34.com>`

---

## Admin Panel

Access Django admin at: `http://127.0.0.1:8000/admin/`

Login with superuser credentials created during setup.

---

## Development Notes

- **DEBUG mode**: Enabled (disable for production)
- **CORS**: Allows all origins (restrict for production)
- **Secret Key**: Hardcoded (use environment variable for production)
- **Tokens**: No expiration set (add expiration for production)
