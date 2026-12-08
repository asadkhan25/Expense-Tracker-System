# 📚 Complete Postman API Guide - Expense Tracker

**Base URL**: `http://localhost:5000/api`

## � Quick Setup
1.  **Login** using the endpoint below to get your `token`.
2.  **Authorization**: usage `Bearer <token>` header for all other requests.

---

## 1. � Authentication

| Method | Endpoint | Description |
|:---|:---|:---|
| **POST** | `/auth/register` | Register new user |
| **POST** | `/auth/login` | Login and get token |
| **GET** | `/auth/me` | Get current user profile |
| **PATCH** | `/auth/update-password` | Update password |

### 📝 Body Examples

**POST** `/auth/register`
```json
{
  "name": "Test User",
  "email": "test@user.com",
  "password": "password123"
}
```

**POST** `/auth/login`
```json
{
  "email": "john.doe@example.com",
  "password": "MalikKing94$"
}
```

**PATCH** `/auth/update-password`
```json
{
  "currentPassword": "MalikKing94$",
  "newPassword": "NewPassword123$"
}
```

---

## 2. 💸 Transactions

| Method | Endpoint | Description |
|:---|:---|:---|
| **GET** | `/transactions` | List all (Filters: type, date, category_id) |
| **POST** | `/transactions` | Create new transaction |
| **GET** | `/transactions/:id` | Get transaction details |
| **PUT** | `/transactions/:id` | Update transaction |
| **DELETE** | `/transactions/:id` | Delete transaction |

### 📝 Body Examples

**POST** `/transactions`
```json
{
  "account_id": 1,
  "category_id": 2,
  "type": "expense",
  "amount": 500.00,
  "date": "2025-12-16",
  "description": "Lunch meeting",
  "receipt_url": ""
}
```
*(Note: `type` can be "income", "expense", or "transfer")*

**PUT** `/transactions/:id`
```json
{
  "amount": 550.00,
  "description": "Lunch meeting - Updated"
}
```

---

## 3. 🏦 Accounts

| Method | Endpoint | Description |
|:---|:---|:---|
| **GET** | `/accounts` | List all accounts |
| **POST** | `/accounts` | Create account |
| **PUT** | `/accounts/:id` | Update account |
| **DELETE** | `/accounts/:id` | Delete account |
| **POST** | `/accounts/transfer` | Transfer money between accounts |

### 📝 Body Examples

**POST** `/accounts`
```json
{
  "name": "HBL Bank",
  "type": "bank",
  "balance": 50000,
  "currency": "PKR",
  "color": "#00FF00",
  "icon": "bank"
}
```
*(Types: "bank", "cash", "credit_card", "investment")*

**PUT** `/accounts/:id`
```json
{
  "name": "HBL Main",
  "balance": 55000
}
```

**POST** `/accounts/transfer`
```json
{
  "from_account_id": 1,
  "to_account_id": 2,
  "amount": 1000,
  "date": "2025-12-16",
  "description": "Monthly Savings Transfer"
}
```

---

## 4. 🏷️ Categories

| Method | Endpoint | Description |
|:---|:---|:---|
| **GET** | `/categories` | List all categories |
| **POST** | `/categories` | Create category |
| **PUT** | `/categories/:id` | Update category |
| **DELETE** | `/categories/:id` | Delete category |

### 📝 Body Examples

**POST** `/categories`
```json
{
  "name": "Groceries",
  "type": "expense",
  "icon": "shopping-cart",
  "color": "#FF5733",
  "budget_limit": 20000
}
```

**PUT** `/categories/:id`
```json
{
  "budget_limit": 25000
}
```

---

## 5. 💰 Budgets

| Method | Endpoint | Description |
|:---|:---|:---|
| **GET** | `/budgets` | List budgets |
| **POST** | `/budgets` | Set a budget |
| **PUT** | `/budgets/:id` | Update budget |
| **DELETE** | `/budgets/:id` | Remove budget |

### 📝 Body Examples

**POST** `/budgets`
```json
{
  "category_id": 5,
  "amount": 15000,
  "period": "monthly",
  "start_date": "2025-12-01",
  "alert_threshold": 80
}
```

**PUT** `/budgets/:id`
```json
{
  "amount": 20000
}
```

---

## 6. 🎯 Savings Goals

| Method | Endpoint | Description |
|:---|:---|:---|
| **GET** | `/goals` | List all goals |
| **POST** | `/goals` | Create goal |
| **PUT** | `/goals/:id` | Update goal |
| **POST** | `/goals/:id/contribute`| Add money to goal |

### 📝 Body Examples

**POST** `/goals`
```json
{
  "title": "New Laptop",
  "target_amount": 150000,
  "deadline": "2026-06-01",
  "description": "For freelance work",
  "color": "#3366FF",
  "icon": "laptop"
}
```

**POST** `/goals/:id/contribute`
```json
{
  "amount": 5000,
  "transaction_id": 123
}
```

---

## 7. 📈 Reports

| Method | Endpoint | Description |
|:---|:---|:---|
| **GET** | `/reports/summary` | Dashboard summary |
| **GET** | `/reports/by-category` | Expenses by category |
| **GET** | `/reports/by-month` | Monthly comparison |
| **GET** | `/reports/trends` | Income vs Expense |
| **GET** | `/reports/export` | Export PDF/CSV (`?format=pdf`) |

*(No Body required for GET requests)*

---

## 8. ⭐ Bonus Features

### Subscriptions
**POST** `/subscriptions`
```json
{
  "name": "Netflix",
  "amount": 1500,
  "currency": "PKR",
  "frequency": "monthly",
  "billing_date": "2025-01-01",
  "reminder_days": 2
}
```

### Investments
**POST** `/investments`
```json
{
  "name": "Bitcoin",
  "symbol": "BTC",
  "type": "crypto",
  "quantity": 0.5,
  "purchase_price": 45000,
  "current_price": 47000,
  "purchase_date": "2024-01-01"
}
```

### Split Transactions
**POST** `/split-transactions`
```json
{
  "transaction_id": 45,
  "splits": [
    { "category_id": 1, "amount": 2000, "note": "My share" },
    { "category_id": 1, "amount": 2000, "note": "Friend's share" }
  ]
}
```
