# 💰 Expense Tracker & Budget Planner

<div align="center">

**A Full-Stack Financial Management Application**

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Screenshots](#-screenshots)
- [Developer](#-developer)
- [License](#-license)

---

## 🌟 Overview

**Expense Tracker & Budget Planner** is a comprehensive financial management system designed to help users take control of their personal finances. Built with modern web technologies, this application provides an intuitive interface for tracking expenses, managing budgets, setting financial goals, and generating detailed financial reports.

### **Key Highlights:**
- 🔐 **Secure Authentication** - JWT-based user authentication with protected routes
- 📊 **Real-time Dashboard** - Visual overview of your financial health
- 💸 **Transaction Management** - Track all income and expenses with detailed categorization
- 💳 **Multi-Account Support** - Manage multiple bank accounts, cash, and cards
- 📈 **Budget Tracking** - Set and monitor spending limits with visual progress indicators
- 🎯 **Financial Goals** - Create savings goals and track progress
- 📑 **Advanced Reports** - Generate PDF/CSV reports with interactive charts
- 🔔 **Smart Reminders** - Never miss a bill payment
- 💰 **Investment Tracking** - Monitor your investment portfolio
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

---

## ✨ Features

### 🔐 **Authentication & Security**
- **User Registration & Login** - Secure account creation with email validation
- **JWT Token Authentication** - Industry-standard token-based security
- **Protected Routes** - Automatic redirection for unauthorized access
- **Password Encryption** - BCrypt hashing for password security
- **Auto Logout** - Session management with token expiry
- **Theme Toggle** - Dark mode and light mode support

### 📊 **Dashboard**
- **Financial Overview** - Total balance, income, and expenses at a glance
- **Visual Analytics** - Interactive charts showing income vs expenses
- **Budget Alerts** - Real-time notifications for budget thresholds
- **Goal Progress** - Track your savings goals with circular progress indicators
- **Recent Transactions** - Quick view of latest financial activities
- **Collapsible Sections** - Organized layout with expandable/collapsible cards

### 💸 **Transactions**
- **Complete CRUD Operations** - Add, edit, delete, and view all transactions
- **Dual Transaction Types** - Support for both income and expense tracking
- **Category Assignment** - Organize transactions by custom categories
- **Account Linking** - Associate transactions with specific accounts
- **Date Management** - Flexible date selection for accurate record-keeping
- **Search & Filter** - Find transactions by date, category, type, or keyword
- **Pagination** - Efficient handling of large transaction lists
- **Bulk Actions** - Delete multiple transactions at once

### 💳 **Accounts**
- **Multiple Account Types** - Cash, Bank Account, Credit Card, Debit Card, E-Wallet
- **Real-time Balance** - Automatic balance updates with each transaction
- **Account Transfers** - Secure money transfers between accounts
- **Account Management** - Add, edit, and delete accounts
- **Visual Cards** - Beautiful card-based UI for each account
- **Balance History** - Track account balance changes over time

### 📁 **Categories**
- **Custom Categories** - Create personalized income and expense categories
- **Category Icons** - Visual icons for quick identification
- **Color Coding** - Assign colors to categories for better visualization
- **Category Management** - Full CRUD operations
- **Usage Statistics** - See which categories are used most frequently
- **Default Categories** - Pre-configured common categories

### 📊 **Budgets**
- **Monthly & Yearly Budgets** - Set spending limits for different time periods
- **Category-based Budgets** - Control spending per category
- **Progress Tracking** - Visual progress bars showing budget utilization
- **Alert Thresholds** - Customizable warnings at 50%, 75%, and 90% usage
- **Overspending Alerts** - Immediate notifications when budget is exceeded
- **Budget History** - Review past budget performance
- **Rollover Options** - Carry unused budget to next period

### 🎯 **Financial Goals**
- **Savings Goals** - Set target amounts for specific purposes
- **Deadline Tracking** - Monitor time remaining to achieve goals
- **Contribution Management** - Add money towards goals with notes
- **Progress Visualization** - Circular progress indicators with percentages
- **Goal Categories** - Emergency Fund, Vacation, Home, Car, Education, etc.
- **Achievement Notifications** - Celebrate when goals are reached
- **Goal History** - Track completed and ongoing goals

### 📑 **Reports & Analytics**
- **Expense Breakdown** - Pie charts showing spending by category
- **Income vs Expenses** - Bar charts comparing monthly income and expenses
- **Trend Analysis** - Line charts showing financial trends over time
- **Monthly Summaries** - Detailed monthly financial reports
- **Export Options** - Download reports as PDF or CSV
- **Date Range Selection** - Generate reports for custom time periods
- **Visual Insights** - Interactive Recharts visualizations

### 🔔 **Reminders**
- **Bill Reminders** - Never miss a payment deadline
- **Recurring Reminders** - Set up automatic reminders for regular bills
- **Custom Notifications** - Personalized reminder messages
- **Reminder Status** - Mark reminders as completed
- **Email Notifications** - Optional email alerts for upcoming bills
- **Snooze Options** - Postpone reminders to a later date

### 💰 **Subscriptions**
- **Subscription Tracking** - Manage all recurring payments in one place
- **Cost Analysis** - Calculate total monthly/yearly subscription costs
- **Renewal Alerts** - Get notified before subscriptions renew
- **Category Organization** - Group subscriptions by type (Entertainment, Software, etc.)
- **Payment Method** - Track which account/card is used for each subscription
- **Cancellation Tracking** - Monitor subscription end dates

### 📈 **Investments**
- **Portfolio Management** - Track stocks, mutual funds, and other investments
- **Performance Metrics** - Monitor gains/losses and ROI
- **Investment Types** - Stocks, Bonds, Mutual Funds, Real Estate, Crypto
- **Purchase History** - Record all investment transactions
- **Current Value Tracking** - Update investment values regularly
- **Dividend Tracking** - Record dividend income

### 💼 **Tax Management**
- **Tax Deduction Tracking** - Record all tax-deductible expenses
- **Tax Category Assignment** - Organize expenses by tax categories
- **Annual Tax Summary** - Generate year-end tax reports
- **Receipt Management** - Upload and store receipt images
- **Tax Calculation** - Estimate tax liability based on income
- **Export for Accountant** - Generate tax-ready reports

### 💱 **Currency Converter**
- **Multi-Currency Support** - Convert between different currencies
- **Real-time Exchange Rates** - Up-to-date conversion rates
- **Currency History** - Track currency value changes
- **Favorite Currencies** - Quick access to frequently used currencies
- **Conversion Calculator** - Instant currency calculations

### 🧠 **AI Insights**
- **Spending Patterns** - AI-powered analysis of spending habits
- **Budget Recommendations** - Smart suggestions for budget optimization
- **Savings Opportunities** - Identify areas to reduce spending
- **Trend Predictions** - Forecast future expenses based on history
- **Anomaly Detection** - Alert for unusual spending patterns
- **Financial Health Score** - Overall financial wellness rating

---

## 🛠 Tech Stack

### **Frontend**
| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI Framework | 18.2.0 |
| **Vite** | Build Tool | 5.0.8 |
| **React Router DOM** | Routing | 6.21.0 |
| **Axios** | HTTP Client | 1.6.2 |
| **Recharts** | Data Visualization | 2.10.3 |
| **React Icons** | Icon Library | 4.12.0 |
| **Context API** | State Management | Built-in |

### **Backend**
| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | Runtime Environment | Latest |
| **Express.js** | Web Framework | 4.18.2 |
| **PostgreSQL** | Database | 8.11.3 |
| **JWT** | Authentication | 9.0.2 |
| **BCrypt.js** | Password Hashing | 2.4.3 |
| **Multer** | File Upload | 1.4.5 |
| **PDFKit** | PDF Generation | 0.14.0 |
| **CSV Writer** | CSV Export | 1.6.0 |
| **Nodemailer** | Email Service | 7.0.11 |
| **Node-Cron** | Task Scheduling | 3.0.3 |
| **Helmet** | Security Headers | 7.1.0 |
| **CORS** | Cross-Origin Resource Sharing | 2.8.5 |
| **Express Rate Limit** | Rate Limiting | 7.1.5 |
| **Express Validator** | Input Validation | 7.0.1 |

---

## 📁 Project Structure

```
Expense-Tracker/
│
├── frontend/                    # React Frontend Application
│   ├── public/                  # Static files
│   ├── src/
│   │   ├── components/          # Reusable UI Components
│   │   │   ├── Footer.jsx       # Application footer with social links
│   │   │   ├── Header.jsx       # Top navigation bar
│   │   │   ├── Layout.jsx       # Main layout wrapper
│   │   │   ├── Modal.jsx        # Reusable modal component
│   │   │   └── Sidebar.jsx      # Navigation sidebar
│   │   │
│   │   ├── context/             # React Context for State Management
│   │   │   ├── AppContext.jsx   # Global app state
│   │   │   ├── AuthContext.jsx  # Authentication state
│   │   │   └── ThemeContext.jsx # Theme (dark/light mode)
│   │   │
│   │   ├── pages/               # Application Pages
│   │   │   ├── Accounts.jsx     # Account management
│   │   │   ├── Budgets.jsx      # Budget tracking
│   │   │   ├── Categories.jsx   # Category management
│   │   │   ├── Currency.jsx     # Currency converter
│   │   │   ├── Dashboard.jsx    # Main dashboard
│   │   │   ├── Goals.jsx        # Financial goals
│   │   │   ├── Insights.jsx     # AI-powered insights
│   │   │   ├── Investments.jsx  # Investment tracking
│   │   │   ├── Login.jsx        # User login
│   │   │   ├── Register.jsx     # User registration
│   │   │   ├── Reminders.jsx    # Bill reminders
│   │   │   ├── Reports.jsx      # Financial reports
│   │   │   ├── Subscriptions.jsx # Subscription management
│   │   │   ├── Tax.jsx          # Tax management
│   │   │   └── Transactions.jsx # Transaction history
│   │   │
│   │   ├── services/            # API Service Layer
│   │   │   └── api.js           # Axios configuration & API calls
│   │   │
│   │   ├── App.jsx              # Root component
│   │   ├── index.css            # Global styles
│   │   └── main.jsx             # Application entry point
│   │
│   ├── .env                     # Environment variables
│   ├── package.json             # Frontend dependencies
│   └── vite.config.js           # Vite configuration
│
├── backend/                     # Node.js Backend API
│   ├── src/
│   │   ├── controllers/         # Request handlers
│   │   │   ├── account_Controller.js
│   │   │   ├── auth_Controller.js
│   │   │   ├── budget_Controller.js
│   │   │   ├── category_Controller.js
│   │   │   ├── currency_Controller.js
│   │   │   ├── dashboard_Controller.js
│   │   │   ├── goal_Controller.js
│   │   │   ├── insight_Controller.js
│   │   │   ├── investment_Controller.js
│   │   │   ├── reminder_Controller.js
│   │   │   ├── report_Controller.js
│   │   │   ├── subscription_Controller.js
│   │   │   ├── tax_Controller.js
│   │   │   └── transaction_Controller.js
│   │   │
│   │   ├── db/                  # Database Configuration
│   │   │   ├── migrate.js       # Database migration script
│   │   │   ├── pool.js          # PostgreSQL connection pool
│   │   │   ├── reset.js         # Database reset script
│   │   │   └── seed.js          # Database seeding script
│   │   │
│   │   ├── middleware/          # Express Middleware
│   │   │   ├── auth.js          # JWT authentication
│   │   │   ├── errorHandler.js  # Global error handling
│   │   │   └── validators.js    # Input validation
│   │   │
│   │   ├── routes/              # API Routes
│   │   │   ├── accountRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── budgetRoutes.js
│   │   │   ├── categoryRoutes.js
│   │   │   ├── currencyRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── goalRoutes.js
│   │   │   ├── insightRoutes.js
│   │   │   ├── investmentRoutes.js
│   │   │   ├── reminderRoutes.js
│   │   │   ├── reportRoutes.js
│   │   │   ├── subscriptionRoutes.js
│   │   │   ├── taxRoutes.js
│   │   │   └── transactionRoutes.js
│   │   │
│   │   ├── services/            # Business Logic
│   │   │   ├── emailService.js  # Email notifications
│   │   │   └── reminderScheduler.js # Cron jobs for reminders
│   │   │
│   │   ├── utils/               # Utility Functions
│   │   │   ├── pdfGenerator.js  # PDF report generation
│   │   │   └── csvGenerator.js  # CSV export
│   │   │
│   │   └── server.js            # Express server entry point
│   │
│   ├── uploads/                 # File uploads directory
│   ├── .env                     # Environment variables
│   └── package.json             # Backend dependencies
│
└── README.md                    # Project documentation
```

---

## 🚀 Installation & Setup

### **Prerequisites**
Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** or **yarn** - Package manager
- **Git** - Version control

### **Step 1: Clone the Repository**
```bash
git clone https://github.com/asadkhan25/expense-tracker.git
cd expense-tracker
```

### **Step 2: Database Setup**

1. **Create PostgreSQL Database:**
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE expense_tracker;

# Exit PostgreSQL
\q
```

2. **Run Database Migrations:**
```bash
cd backend
npm run migrate
```

3. **Seed Database (Optional):**
```bash
npm run seed
```

### **Step 3: Backend Setup**

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=expense_tracker

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

4. **Start backend server:**
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Backend will run on: **http://localhost:5000**

### **Step 4: Frontend Setup**

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```env
VITE_API_URL=http://localhost:5000/api
```

4. **Start frontend development server:**
```bash
npm run dev
```

Frontend will run on: **http://localhost:5173**

### **Step 5: Access the Application**

Open your browser and navigate to:
```
http://localhost:5173
```

**Default Test Credentials:**
- Email: `test@example.com`
- Password: `password123`

---

## 🔧 Environment Variables

### **Frontend (.env)**
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

### **Backend (.env)**
| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port number | `5000` |
| `NODE_ENV` | Environment mode | `development` or `production` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USER` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `your_password` |
| `DB_NAME` | Database name | `expense_tracker` |
| `JWT_SECRET` | Secret key for JWT | `your_secret_key` |
| `JWT_EXPIRE` | Token expiration time | `7d` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | Email address | `your_email@gmail.com` |
| `EMAIL_PASSWORD` | Email app password | `your_app_password` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

---

## 📡 API Documentation

### **Base URL**
```
http://localhost:5000/api
```

### **Authentication Endpoints**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | ❌ |
| POST | `/auth/login` | User login | ❌ |
| GET | `/auth/me` | Get current user | ✅ |
| PUT | `/auth/update` | Update user profile | ✅ |

### **Transaction Endpoints**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/transactions` | Get all transactions | ✅ |
| GET | `/transactions/:id` | Get single transaction | ✅ |
| POST | `/transactions` | Create transaction | ✅ |
| PUT | `/transactions/:id` | Update transaction | ✅ |
| DELETE | `/transactions/:id` | Delete transaction | ✅ |

### **Account Endpoints**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/accounts` | Get all accounts | ✅ |
| POST | `/accounts` | Create account | ✅ |
| PUT | `/accounts/:id` | Update account | ✅ |
| DELETE | `/accounts/:id` | Delete account | ✅ |
| POST | `/accounts/transfer` | Transfer between accounts | ✅ |

### **Budget Endpoints**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/budgets` | Get all budgets | ✅ |
| GET | `/budgets/status` | Get budget status | ✅ |
| POST | `/budgets` | Create budget | ✅ |
| PUT | `/budgets/:id` | Update budget | ✅ |
| DELETE | `/budgets/:id` | Delete budget | ✅ |

### **Goal Endpoints**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/goals` | Get all goals | ✅ |
| POST | `/goals` | Create goal | ✅ |
| POST | `/goals/:id/contribute` | Add contribution | ✅ |
| PUT | `/goals/:id` | Update goal | ✅ |
| DELETE | `/goals/:id` | Delete goal | ✅ |

### **Report Endpoints**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/reports/summary` | Get financial summary | ✅ |
| GET | `/reports/trends` | Get spending trends | ✅ |
| GET | `/reports/export?type=pdf` | Export as PDF | ✅ |
| GET | `/reports/export?type=csv` | Export as CSV | ✅ |

### **Dashboard Endpoint**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/dashboard` | Get dashboard data | ✅ |

---

## 🎨 Screenshots

### **Login Page**
![Login Page](./screenshots/login.png)
*Secure authentication with email and password*

### **Dashboard**
![Dashboard](./screenshots/dashboard.png)
*Comprehensive financial overview with charts and statistics*

### **Transactions**
![Transactions](./screenshots/transactions.png)
*Complete transaction history with filters and search*

### **Budgets**
![Budgets](./screenshots/budgets.png)
*Budget tracking with visual progress indicators*

### **Goals**
![Goals](./screenshots/goals.png)
*Financial goals with contribution tracking*

### **Reports**
![Reports](./screenshots/reports.png)
*Interactive charts and export options*

---

## 👨‍💻 Developer

<div align="center">

### **Asad Khan**
**Full Stack Developer**

[![GitHub](https://img.shields.io/badge/GitHub-asadkhan25-181717?logo=github)](https://github.com/asadkhan25)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-asad--reactdev-0A66C2?logo=linkedin)](https://www.linkedin.com/in/asad-reactdev/)
[![Email](https://img.shields.io/badge/Email-asadkhan.ak.786.25%40gmail.com-EA4335?logo=gmail)](mailto:asadkhan.ak.786.25@gmail.com)

</div>

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **React Team** - For the amazing frontend framework
- **Express.js** - For the robust backend framework
- **PostgreSQL** - For the reliable database system
- **Recharts** - For beautiful data visualizations
- **React Icons** - For comprehensive icon library

---

## 🔮 Future Enhancements

- [ ] Mobile application (React Native)
- [ ] AI-powered spending insights
- [ ] Recurring transactions automation
- [ ] Bank account integration via Plaid
- [ ] Multi-currency support
- [ ] Shared budgets for families
- [ ] Receipt OCR scanning
- [ ] Voice-activated expense logging
- [ ] Cryptocurrency tracking
- [ ] Financial advisor chatbot

---

## 📞 Support

If you encounter any issues or have questions:

1. **Check the documentation** in this README
2. **Search existing issues** on GitHub
3. **Create a new issue** with detailed information
4. **Contact the developer** via email

---

<div align="center">

**Made with ❤️ by Muhammad Asad**

⭐ **Star this repository if you found it helpful!** ⭐

</div>
