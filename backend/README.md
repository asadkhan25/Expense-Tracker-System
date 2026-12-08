# Expense Tracker & Budget Planner API

A comprehensive RESTful API for personal finance management, built with Node.js, Express, and PostgreSQL.

## Features

- **Transaction Management**: Track income/expense transactions with categories, dates, descriptions, and receipt uploads
- **Budget Planning**: Create monthly/yearly budgets with alerts when nearing limits
- **Financial Goals**: Set savings goals and track progress with contributions
- **Reports & Analytics**: Generate expense breakdowns, trends, and export to PDF/CSV
- **Account Management**: Manage multiple accounts (bank, cash, credit cards) with balance tracking
- **Dashboard**: Get a comprehensive overview of your financial status

## Tech Stack

- Node.js with Express
- PostgreSQL database
- JWT authentication
- Input validation (express-validator)
- File upload (multer)
- Security (helmet, cors, rate limiting)
- PDF generation (pdfkit)
- CSV export (csv-writer)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Installation

1. Clone the repository and navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your database credentials and JWT secret.

4. Create the PostgreSQL database:
```sql
CREATE DATABASE expense_tracker;
```

5. Run migrations:
```bash
npm run migrate
```

6. (Optional) Seed demo data:
```bash
npm run seed
```

Demo credentials: `demo@example.com` / `demo123`

7. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user profile |
| PATCH | `/api/auth/update-password` | Update password |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | List transactions (with filters) |
| GET | `/api/transactions/:id` | Get single transaction |
| POST | `/api/transactions` | Create transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |

**Query Parameters for GET /api/transactions:**
- `page`, `limit` - Pagination
- `type` - Filter by income/expense/transfer
- `category_id` - Filter by category
- `account_id` - Filter by account
- `start_date`, `end_date` - Date range
- `search` - Search description
- `sort_by`, `sort_order` - Sorting

### Accounts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/accounts` | List all accounts |
| GET | `/api/accounts/:id` | Get single account |
| POST | `/api/accounts` | Create account |
| PUT | `/api/accounts/:id` | Update account |
| DELETE | `/api/accounts/:id` | Delete account |
| GET | `/api/accounts/:id/transactions` | Get account transactions |
| POST | `/api/accounts/transfer` | Transfer between accounts |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets` | List all budgets |
| GET | `/api/budgets/status` | Get current month budget status |
| POST | `/api/budgets` | Create budget |
| PUT | `/api/budgets/:id` | Update budget |
| DELETE | `/api/budgets/:id` | Delete budget |

### Goals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals` | List all goals |
| GET | `/api/goals/:id` | Get goal with contributions |
| POST | `/api/goals` | Create goal |
| PUT | `/api/goals/:id` | Update goal |
| DELETE | `/api/goals/:id` | Delete goal |
| POST | `/api/goals/:id/contribute` | Add contribution to goal |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/summary` | Get financial summary |
| GET | `/api/reports/by-category` | Expense breakdown by category |
| GET | `/api/reports/by-month` | Monthly comparison |
| GET | `/api/reports/trends` | Income/expense trends |
| GET | `/api/reports/export` | Export to PDF/CSV |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get comprehensive dashboard data |

## Request/Response Examples

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

### Create Transaction
```bash
POST /api/transactions
Authorization: Bearer <token>
Content-Type: application/json

{
  "account_id": 1,
  "category_id": 5,
  "type": "expense",
  "amount": 25.50,
  "description": "Lunch at restaurant",
  "date": "2025-12-12"
}
```

### Create Budget
```bash
POST /api/budgets
Authorization: Bearer <token>
Content-Type: application/json

{
  "category_id": 5,
  "amount": 500,
  "period": "monthly",
  "start_date": "2025-12-01",
  "alert_threshold": 80
}
```

### Create Goal
```bash
POST /api/goals
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Vacation Fund",
  "target_amount": 5000,
  "deadline": "2026-06-01",
  "description": "Summer vacation to Europe"
}
```

### Contribute to Goal
```bash
POST /api/goals/1/contribute
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 200,
  "note": "Monthly savings"
}
```

## Error Handling

All errors follow this format:
```json
{
  "status": "fail",
  "message": "Error description"
}
```

## License

ISC
