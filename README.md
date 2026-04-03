# Finance Data Processing and Access Control System

A complete, production-ready backend system designed for managing and analyzing financial records, featuring strict role-based access control (RBAC), advanced MongoDB aggregations, and smart transaction categorization.

##  Features

- **Robust Authentication & RBAC**: JWT-based authentication with strict role definitions (`Admin`, `Analyst`, `Viewer`), complete with authorization middleware.
- **Smart Categorization**: Expenses are automatically categorized based on description keywords (e.g., "zomato" → Food) if an explicit category isn't provided.
- **Advanced Analytics & Insights**:
  - Summaries (total income/expense, net balance)
  - Category-wide totals
  - Monthly time-series trends using Mongoose pipelines
  - Custom financial insights (actionable alerts, highest spend detections)
- **Proactive Budget Alerts**: The system evaluates your current month spending immediately upon adding a new expense, delivering warnings if expenses exceed income.
- **Enhanced Data Operations**: Soft delete implementation, pagination, date-filtering, search capabilities, and strictly filtered responses ensuring cross-tenant data privacy for non-admin users.
- **Error Handling & Validation**: Centralized custom `AppError` handlers and `Joi` validation schema middleware to guarantee clean and robust code.
- **Security**: Added `helmet`, `cors`, and `express-rate-limit`.

##  Project Structure (Clean Architecture Concept)
```bash
src/
├── config/             # Environment configs & Mongoose initialization
├── controllers/        # Request handling mappings
├── middlewares/        # Express Middlewares (Validation, Auth)
├── models/             # Mongoose Schemas (User, FinancialRecord)
├── routes/             # RESTful entry routes
├── services/           # DB communications & Core Business Logic
├── utils/              # Resusable utilities (App Error, categorizer)
├── app.js              # Application middleware bindings
└── server.js           # Express App Entrypoint
```

##  Setup Instructions

1. **Prerequisites**: Ensure you have Node.js and MongoDB installed on your system.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Environment Setup**: The `.env` file should be located at the root.
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/finance_manager
   JWT_SECRET=super_secret_jwt_key_for_development
   JWT_EXPIRES_IN=7d
   NODE_ENV=development
   ```
4. **Run the Application**:
   ```bash
   npm run dev
   ```

##  API Endpoints Reference

### Authentication
- `POST /api/v1/auth/register` (body: `name, email, password, [role]`) -> *Returns user and token*
- `POST /api/v1/auth/login` (body: `email, password`) -> *Returns user and token*
- `GET /api/v1/auth/users` (*Admin only*) -> *Returns paginated user list*

### Financial Records (Auth Required)
- `POST /api/v1/records` (*Admin, Analyst*) -> *Create record. Returns potential expense alerts*
- `GET /api/v1/records` -> *List records. Viewers get only their data. Includes query `?page`, `?limit`, `?category`, `?startDate`, `?endDate`, `?search`.*
- `PUT /api/v1/records/:id` (*Admin, Analyst*) -> *Update record*
- `DELETE /api/v1/records/:id` (*Admin only*) -> *Soft deletes a record*

### Dashboard Analytics (Auth Required)
- `GET /api/v1/analytics/summary` -> *Total income, expense, and net balance.*
- `GET /api/v1/analytics/category-totals` -> *Breakdown by categories mapped against totals.*
- `GET /api/v1/analytics/monthly-trends` -> *Month-over-Month charting payload for front-end consumption.*
- `GET /api/v1/analytics/insights` -> *Meaningful insights message, top-heavy category identification.*

##  Design Decisions & Assumptions
1. **Separation of Services vs Controllers**: Used the `Service` layer to hold all complex core logic (aggregations, calculations) rather than bloat the controllers. Controllers exclusively unpack the request, call the service, and dispatch the JSON response.
2. **Strict RBAC Constraints**:
   - `Viewer` can only read their own analytics and records.
   - `Analyst` can view and write their own records, but cannot delete.
   - `Admin` has widespread privileges, including querying cross-user data (via `?user=id` query string) and performing soft deletes.
3. **Smart Categorizer Execution Runtime**: Fired purely on the server-side via `src/utils/categorizer.js` when processing the initial `POST` payload if `category` field is omitted. 
4. **Soft Delete vs Hard Delete**: Because financial statistics must be auditable, records are flagged with `isDeleted: true` instead of removed completely. A query middleware `financialRecordSchema.pre(/^find/, ...)` inherently hides these from application layer `SELECT` queries seamlessly.
