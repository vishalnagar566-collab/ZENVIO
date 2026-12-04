# ZENVIO – Full-Stack E-Commerce Mobile Application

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
- Return and exchange requests
- Order status updates and notifications

### 📍 Address Management
- Add delivery addresses
- Manage saved addresses

### 💳 Checkout & Payments
- Checkout and order processing
- Cash on Delivery
- Demo online/card payment integration
- Payment status tracking

## 📱 Application Screenshots

Screenshots of the ZENVIO mobile application. Personal customer information has been excluded.

### 🏠 Home & Shopping

![Home](screenshots/zenvio-01.jpg)
![Shopping](screenshots/zenvio-02.jpg)
![Shopping](screenshots/zenvio-03.jpg)
![Shopping](screenshots/zenvio-04.jpg)
![Shopping](screenshots/zenvio-05.jpg)

### 👟 Products & Categories

![Products](screenshots/zenvio-06.jpg)
![Products](screenshots/zenvio-07.jpg)
![Products](screenshots/zenvio-08.jpg)
![Products](screenshots/zenvio-09.jpg)
![Products](screenshots/zenvio-10.jpg)
![Categories](screenshots/zenvio-11.jpg)
![Products](screenshots/zenvio-12.jpg)
![Products](screenshots/zenvio-13.jpg)

### 🛒 Cart & Checkout

![Cart](screenshots/zenvio-14.jpg)
![Cart](screenshots/zenvio-15.jpg)
![Checkout](screenshots/zenvio-16.jpg)
![Checkout](screenshots/zenvio-17.jpg)
![Checkout](screenshots/zenvio-18.jpg)

### 📦 Orders & Tracking

![Orders](screenshots/zenvio-19.jpg)
![Orders](screenshots/zenvio-20.jpg)
![Order Tracking](screenshots/zenvio-21.jpg)
![Orders](screenshots/zenvio-22.jpg)
![Orders](screenshots/zenvio-23.jpg)
![Orders](screenshots/zenvio-24.jpg)
![Orders](screenshots/zenvio-25.jpg)
![Orders](screenshots/zenvio-26.jpg)

### ⭐ Reviews & Ratings

![Reviews](screenshots/zenvio-27.jpg)
![Reviews](screenshots/zenvio-28.jpg)
![Reviews](screenshots/zenvio-29.jpg)

### 💳 Payments & Order Details

![Payment](screenshots/zenvio-30.jpg)
![Order Details](screenshots/zenvio-32.jpg)
![Order Details](screenshots/zenvio-33.jpg)
![Order Details](screenshots/zenvio-34.jpg)
![Order Details](screenshots/zenvio-35.jpg)
![Order Details](screenshots/zenvio-36.jpg)
![Order Details](screenshots/zenvio-37.jpg)
![Order Details](screenshots/zenvio-38.jpg)
![Order Details](screenshots/zenvio-39.jpg)

## 🛠️ Technology Stack

### Frontend
- React Native
- Expo
- JavaScript / TypeScript
- Expo Router
- Expo SecureStore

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
├── screenshots/
│   ├── zenvio-01.jpg
│   ├── ...
│   └── zenvio-39.jpg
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
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Configure PostgreSQL database settings and environment variables according to your local setup.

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
cd zenvio-app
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

[ZENVIO – Full-Stack E-Commerce Application](https://github.com/vishalnagar566-collab/ZENVIO)

## 👨‍💻 Author

**Vishal Nagar**

[GitHub Profile](https://github.com/vishalnagar566-collab)

## 📌 Project Status

Portfolio project – developed for demonstration and showcasing full-stack development skills.
