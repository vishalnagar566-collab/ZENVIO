# ZENVIO – Full-Stack E-Commerce Application

ZENVIO is a full-stack e-commerce mobile application developed to provide a smooth, secure, and convenient online shopping experience.

The project includes a React Native mobile application and a Django REST Framework backend connected to a PostgreSQL database.

## 🚀 Key Features

### 🛍️ Shopping Experience
- Product listing and product details
- Product categories
- Product search and filters
- Shopping cart
- Save for Later

### ⭐ Reviews & Ratings
- Submit product reviews and ratings
- Display average product ratings
- Display total review count
- Customer reviews with ratings and comments
- Verified purchase review system

### 📦 Order Management
- Place orders
- Order history
- Order tracking
- Order cancellation
- Return and refund management
- Order status updates and notifications

### 📍 Address Management
- Add delivery addresses
- Manage saved addresses

### 💳 Checkout & Payments
- Checkout and order processing
- Payment module

## 🛠️ Technology Stack

### Frontend
- React Native
- Expo
- JavaScript / TypeScript
- Expo Router
- SecureStore

### Backend
- Python
- Django
- Django REST Framework
- PostgreSQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman

## 📁 Project Structure

```text
ZENVIO/
│
├── addresses/
├── cart/
├── config/
├── orders/
├── payments/
├── products/
│
├── zenvio-app/
│   ├── src/
│   ├── assets/
│   ├── package.json
│   └── README.md
│
├── manage.py
├── requirements.txt
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/vishalnagar566-collab/ZENVIO.git
```

### 2. Open the project directory

```bash
cd ZENVIO
```

### 3. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv venv
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Configure your PostgreSQL database and environment variables according to your local setup.

Run database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

### 4. Frontend Setup

Open another terminal:

```bash
cd ZENVIO/zenvio-app
```

Install dependencies:

```bash
npm install
```

Start Expo:

```bash
npx expo start
```

## 🔗 Repository

GitHub: [ZENVIO – Full-Stack E-Commerce Application](https://github.com/vishalnagar566-collab/ZENVIO)

## 👨‍💻 Author

**Vishal Nagar**

GitHub: [vishalnagar566-collab](https://github.com/vishalnagar566-collab)

## 📌 Project Status

Actively developed.

