# 🔥 Khuda Lagse — Backend API

Node.js + Express + MongoDB REST API for the Khuda Lagse food delivery platform.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Edit `.env` and add your MongoDB URI:
```
MONGO_URI=mongodb+srv://USER:PASS@cluster0.mongodb.net/khudalagse
JWT_SECRET=any_long_random_string_here
PORT=5000
```

### 3. Run the server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

### 4. Verify it works
Open: http://localhost:5000
You should see: `🔥 Khuda Lagse API is running!`

> **Demo data is seeded automatically** on first run — no manual setup needed!

---

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | demo@khuda.com | demo123 |
| Owner | owner@owner.com | owner123 |
| Rider | rider@rider.com | rider123 |
| Admin | admin@admin.com | admin123 |

---

## 📁 Folder Structure

```
khuda-lagse-backend/
├── server.js              ← Entry point
├── .env.example           ← Environment template
├── config/
│   ├── db.js              ← MongoDB connection
│   └── seed.js            ← Demo data seeder
├── models/
│   ├── User.js            ← User schema (all roles)
│   ├── Restaurant.js      ← Restaurant + menu schema
│   ├── Order.js           ← Order schema
│   ├── Rider.js           ← Rider profile schema
│   └── Promo.js           ← Promo codes schema
├── routes/
│   ├── auth.js            ← Register, Login, Profile
│   ├── restaurants.js     ← CRUD + Menu management
│   ├── orders.js          ← Place, track, update orders
│   ├── riders.js          ← Rider workflow
│   ├── users.js           ← Addresses, Favourites, Avatar
│   ├── promos.js          ← Promo codes
│   └── admin.js           ← Dashboard stats
├── middleware/
│   ├── auth.js            ← JWT verification + role guard
│   └── upload.js          ← Multer image upload
└── uploads/               ← Uploaded images stored here
```

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| PUT | `/api/auth/update` | Update profile | ✅ |
| PUT | `/api/auth/change-password` | Change password | ✅ |

### Restaurants
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/restaurants` | List all restaurants | ❌ |
| GET | `/api/restaurants/:id` | Get single restaurant | ❌ |
| POST | `/api/restaurants` | Create restaurant | Admin |
| PUT | `/api/restaurants/:id` | Update restaurant | Owner/Admin |
| PATCH | `/api/restaurants/:id/toggle` | Toggle open/closed | Owner/Admin |
| POST | `/api/restaurants/:id/menu` | Add menu item | Owner/Admin |
| PUT | `/api/restaurants/:id/menu/:itemId` | Update menu item | Owner/Admin |
| DELETE | `/api/restaurants/:id/menu/:itemId` | Delete menu item | Owner/Admin |

### Orders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/orders` | Place order | Customer |
| GET | `/api/orders` | List orders | ✅ |
| GET | `/api/orders/:id` | Get order detail | ✅ |
| PATCH | `/api/orders/:id/status` | Update status | ✅ |
| PATCH | `/api/orders/:id/assign-rider` | Assign rider | Owner/Admin |

### Riders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/riders/me` | Get own profile | Rider |
| PATCH | `/api/riders/toggle-online` | Go online/offline | Rider |
| GET | `/api/riders/available-orders` | See available jobs | Rider |
| PATCH | `/api/riders/accept/:orderId` | Accept delivery | Rider |
| PATCH | `/api/riders/complete/:orderId` | Mark delivered | Rider |
| GET | `/api/riders` | All riders | Admin |

### Promos
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/promos` | List active promos | ❌ |
| POST | `/api/promos/validate` | Validate code | ✅ |
| POST | `/api/promos` | Create promo | Admin |
| DELETE | `/api/promos/:id` | Delete promo | Admin |

### Users
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/addresses` | Get addresses | ✅ |
| POST | `/api/users/addresses` | Add address | ✅ |
| DELETE | `/api/users/addresses/:id` | Remove address | ✅ |
| POST | `/api/users/favourites/:restId` | Toggle favourite | ✅ |
| GET | `/api/users/favourites` | Get favourites | ✅ |
| POST | `/api/users/avatar` | Upload avatar | ✅ |
| GET | `/api/users` | All users | Admin |

### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/stats` | Platform stats | Admin |
| GET | `/api/admin/recent-orders` | Recent orders | Admin |
| GET | `/api/admin/top-restaurants` | Top restaurants | Admin |

---

## 🧪 Test with cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@khuda.com","password":"demo123"}'

# Get restaurants
curl http://localhost:5000/api/restaurants

# Place an order (use token from login)
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "restaurantId": "RESTAURANT_ID",
    "items": [{"menuItemId": "ITEM_ID", "quantity": 2}],
    "paymentMethod": "cash",
    "deliveryAddress": "House 12, Kafrul, Dhaka"
  }'
```

---

## ☁️ Free Deployment

### MongoDB Atlas (Free Database)
1. Go to https://cloud.mongodb.com
2. Create free cluster → Get connection string
3. Paste into `.env` as `MONGO_URI`

### Railway (Free Backend Hosting)
1. Go to https://railway.app
2. New Project → Deploy from GitHub
3. Add environment variables from your `.env`
4. Done! You get a live URL like `https://khuda-lagse.railway.app`

### Connect Frontend
In your `KhudaLagse.html`, find the `ping()` function and update:
```js
const API = 'https://khuda-lagse.railway.app'; // your Railway URL
const res = await fetch(`${API}/api/restaurants`);
```

---

## 🛠 Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4
- **Database**: MongoDB (Mongoose ODM)
- **Auth**: JWT + bcryptjs
- **File Upload**: Multer
- **Env**: dotenv

---

## 📄 License

MIT © 2026 Khuda Lagse
