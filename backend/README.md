# Invoice Generator Pro - Backend API

This is the backend API server for the Invoice Generator Pro application.

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (installed locally or use MongoDB Atlas)

### Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup**
   - Copy `.env` file and update the values:
   ```bash
   cp .env .env.local
   ```
   
   - Update the following variables in `.env.local`:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/invoice_generator
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   FRONTEND_URL=http://localhost:3000
   ```

3. **Database Setup**
   
   **Option 1: Local MongoDB**
   - Install MongoDB Community Server
   - Start MongoDB service
   - Database will be created automatically

   **Option 2: MongoDB Atlas (Cloud)**
   - Create free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster
   - Get connection string and update `MONGODB_URI` in `.env`

4. **Start the Server**
   ```bash
   # For development
   npm run dev
   
   # For production
   npm start
   ```

The API server will start on `http://localhost:5000`

## 📚 API Endpoints

### Authentication

#### Register New User
```http
POST /api/register
Content-Type: application/json

{
  "shopName": "ABC Electronics",
  "ownerName": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login User
```http
POST /api/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Health Check
```http
GET /api/health
```

### Products (Requires Authentication)

#### Get User Products
```http
GET /api/products
Authorization: Bearer <jwt_token>
```

#### Save/Update Product
```http
POST /api/products
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Laptop",
  "price": 45000,
  "gst": 18,
  "category": "electronics",
  "minQuantity": 1
}
```

#### Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer <jwt_token>
```

### Customers (Requires Authentication)

#### Get User Customers
```http
GET /api/customers
Authorization: Bearer <jwt_token>
```

#### Save Customer
```http
POST /api/customers
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Customer Name",
  "phone": "1234567890",
  "address": "Customer Address"
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Login/Register**: Returns a JWT token and user data
2. **Token Storage**: Store token in localStorage on frontend
3. **API Calls**: Include token in `Authorization: Bearer <token>` header
4. **Token Expiry**: 7 days (configurable)

## 🗄️ Database Schema

### Users Collection
```javascript
{
  shopName: String (required),
  ownerName: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  createdAt: Date,
  lastLogin: Date
}
```

### Products Collection
```javascript
{
  userId: String (required),
  name: String (required),
  code: String,
  price: Number (required),
  gst: Number (required),
  description: String,
  category: String (default: 'general'),
  minQuantity: Number (default: 1),
  createdAt: Date
}
```

### Customers Collection
```javascript
{
  userId: String (required),
  name: String (required),
  phone: String (required),
  address: String,
  createdAt: Date
}
```

## 🛠️ Development

### Project Structure
```
backend/
├── server.js          # Main server file
├── package.json       # Dependencies and scripts
├── .env               # Environment variables
└── README.md          # This file
```

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon (if installed)

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/invoice_generator |
| JWT_SECRET | JWT signing secret | your-secret-key |
| FRONTEND_URL | Frontend URL for CORS | http://localhost:3000 |

## 🚨 Security Notes

1. **JWT Secret**: Change the `JWT_SECRET` in production
2. **Password Hashing**: Uses bcryptjs for secure password hashing
3. **CORS**: Configured for frontend URL
4. **Input Validation**: Basic validation on required fields

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Verify network connectivity

2. **Port Already in Use**
   - Change PORT in `.env` or kill process on port 5000

3. **CORS Errors**
   - Update `FRONTEND_URL` in `.env`
   - Check frontend URL matches

4. **JWT Token Invalid**
   - Token may have expired (7 days)
   - Check JWT_SECRET matches between server restarts

### Logs
- Check console output for detailed error messages
- MongoDB connection status logged on server start

## 📝 Next Features

- Invoice data storage and retrieval
- User profile management
- Password reset functionality
- Data export/import
- Advanced product search and filtering
