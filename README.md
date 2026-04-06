# Finance Dashboard UI

## Overview

This project is a frontend Finance Dashboard application designed to help users track and understand their financial activity through a clean and interactive interface.

The dashboard provides insights into income, expenses, and spending patterns using visualizations and structured data representation. The focus of this project is on UI/UX design, component structure, and frontend state management rather than backend integration.

---

## Features

### Dashboard Overview

* Summary cards displaying Total Balance, Income, Expenses, and Savings Rate
* Time-based visualization showing balance trends
* Category-based visualization showing spending breakdown

### Transactions Management

* List of transactions with date, description, category, type, and amount
* Search functionality for quick lookup
* Filtering by category, type, and date
* Sorting support
* Add, edit, and delete transactions (Admin role only)

### Role-Based UI

* Viewer role: read-only access
* Admin role: can add, edit, and delete transactions
* Role switching implemented on the frontend

### Insights Section

* Identification of highest spending category
* Monthly income vs expense comparison
* Spending distribution across categories
* Dynamically generated observations based on data

### Budget Tracking (Additional Feature)

* Category-wise budget allocation
* Progress tracking using visual indicators
* Status indicators such as On Track, Near Limit, and Over Budget

### UI/UX Enhancements

* Responsive design across desktop, tablet, and mobile
* Dark and light mode support
* Interactive and visually consistent charts
* Loading states and empty states handling
* Toast notifications for user actions
* Smooth transitions and hover interactions

---

## Tech Stack

* React (Create React App)
* Tailwind CSS
* Context API for state management
* Custom hooks for reusable logic
* Chart library for data visualization

---

## Project Structure

```
src/
 ├── components/
 │    ├── Card.jsx
 │    ├── Sidebar.jsx
 │    ├── Topbar.jsx
 │    ├── TransactionModal.jsx
 │    ├── EmptyState.jsx
 │    ├── Skeleton.jsx
 │    ├── Tooltip.jsx
 │
 ├── context/
 │    ├── AppContext.jsx
 │    ├── BudgetContext.jsx
 │    ├── ToastContext.jsx
 │
 ├── hooks/
 │    ├── useFinance.js
 │    ├── useKeyboard.js
 │
 ├── data/
 │    ├── mockData.js
 │
 ├── pages/
 │    ├── Dashboard.jsx
 │    ├── Transactions.jsx
 │    ├── Insights.jsx
 │    ├── Budgets.jsx
 │
 ├── App.jsx
 ├── index.js
 ├── index.css
```

---

## Getting Started

### Installation

Clone the repository:

```
git clone https://github.com/apoorvashankar611/finance-dashboard-interface.git
cd finance-dashboard-interface/ledger-v2
```

Install dependencies:

```
npm install
```

Run the application:

```
npm start
```

Open http://localhost:3000 in your browser.

---

## Live Demo

https://finance-dashboard-interface-cyan.vercel.app/

---

## Approach

The application is built using a modular and scalable architecture. The codebase is organized into components, pages, hooks, and context layers to ensure separation of concerns and maintainability.

* UI components are reusable and independent
* State is managed using Context API for global accessibility
* Custom hooks encapsulate business logic and improve reusability
* Mock data is used to simulate real-world scenarios
* Role-based UI behavior is implemented at the frontend level

The design prioritizes clarity, usability, and quick access to financial insights.

---

## Assumptions

* No backend or API integration is used
* All data is locally managed or mocked
* Role-based access is simulated on the frontend
* Focus is on frontend architecture and user experience

---

## Future Enhancements

* Integration with backend APIs
* Authentication and real role-based access control
* Advanced analytics and predictive insights
* Export functionality improvements
* Enhanced mobile-first experience

---

## Author

Apoorva Shankar
