
 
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


