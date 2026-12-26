# Hotel Management System (MERN Stack)

A complete full-stack Hotel Management System built with **React 19**, **Vite**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB**. 

This system manages hotel daily operations including room bookings, front desk check-ins/check-outs, staff management, room cleaning (housekeeping), maintenance requests, billing/invoicing with PDF & email receipts, and a self-service portal for guests.

## 🌐 Live Demo

- **Frontend (Web App):** [https://luxurystay-hotels.vercel.app](https://luxurystay-hotels.vercel.app)
- **Backend API:** [https://hotel-management-backend-lemon.vercel.app](https://hotel-management-backend-lemon.vercel.app)
- **Database:** MongoDB Atlas
- **Media Storage:** Cloudinary
- **Hosting:** Vercel (Frontend & Serverless Backend)

---

## 🛠️ Tech Stack

### Frontend
- **React 19** with **Vite**
- **Tailwind CSS v4** for styling
- **React Router DOM v7** for routing and protected layouts
- **Axios** for API requests
- **React Icons** for UI iconography
- **jsPDF** & **html2canvas** for generating and downloading invoices

### Backend
- **Node.js** & **Express.js v5** (ES Modules)
- **MongoDB** & **Mongoose** for database management
- **JWT (JSON Web Tokens)** & **Bcrypt** for secure authentication
- **Multer** & **Cloudinary** for image uploads (rooms & gallery)
- **Nodemailer** (Gmail SMTP) for sending digital invoices via email
- **CORS** & **Dotenv**

---

## 📁 Project Folder Structure

```text
Hotel-Management-System/
│
├── README.md                           # Project documentation
├── .gitignore                          # Git ignore rules for node_modules and .env
│
├── backend/                            # Backend REST API Server
│   ├── .env                            # Environment variables (port, db uri, jwt, email, cloudinary)
│   ├── .env.example                    # Example environment template
│   ├── package.json                    # Backend dependencies and scripts
│   ├── server.js                       # Server entry point & route mounting
│   ├── vercel.json                     # Vercel serverless deployment config
│   │
│   ├── config/                         # App configurations
│   │   ├── cloudinary.js               # Cloudinary setup for image storage
│   │   ├── db.js                       # MongoDB connection logic
│   │   └── upload.js                   # Multer storage configuration
│   │
│   ├── controllers/                    # Business logic for all routes
│   │   ├── authController.js           # Login and signup handlers
│   │   ├── billingController.js        # Billing calculations and invoice email
│   │   ├── feedbackController.js       # Guest feedback and testimonials
│   │   ├── galleryController.js        # Hotel gallery image management
│   │   ├── guestController.js          # Guest profile records
│   │   ├── guestServiceController.js   # Room service, laundry & wake-up requests
│   │   ├── housekeepingController.js   # Room cleaning tasks management
│   │   ├── maintenanceController.js    # Facility repair requests and status
│   │   ├── notificationController.js   # In-app notifications
│   │   ├── reportController.js         # Revenue, bookings, and occupancy analytics
│   │   ├── reservationController.js    # Booking creation, check-in & check-out
│   │   ├── roomController.js           # Room inventory, rates, and amenities
│   │   ├── staffController.js          # Staff directory and role assignments
│   │   ├── systemController.js         # Hotel settings, tax rates, and prices
│   │   └── uploadController.js         # File upload to Cloudinary
│   │
│   ├── middleware/                     # Express middlewares
│   │   ├── authMiddleware.js           # Verifies JWT token
│   │   └── roleMiddleware.js           # Checks user role permissions
│   │
│   ├── models/                         # Mongoose Data Models (12 Models)
│   │   ├── Billing.js                  # Invoices, room charges, and tax info
│   │   ├── Feedback.js                 # Public reviews and ratings
│   │   ├── GalleryImage.js             # Image URLs and categories
│   │   ├── Guest.js                    # Extended guest profile details
│   │   ├── GuestService.js             # Extra services requested by guests
│   │   ├── Housekeeping.js             # Room cleaning assignments and status
│   │   ├── Maintenance.js              # Maintenance issues and repair costs
│   │   ├── Notification.js             # User notifications
│   │   ├── Reservation.js              # Booking details and dates
│   │   ├── Room.js                     # Room specs, prices, and status
│   │   ├── SystemSetting.js            # Hotel global settings & service charges
│   │   └── User.js                     # User login credentials and roles
│   │
│   ├── routes/                         # API route endpoints
│   │   ├── authRoutes.js               # /api/auth
│   │   ├── billingRoutes.js            # /api/billing
│   │   ├── feedbackRoutes.js           # /api/feedback
│   │   ├── galleryRoutes.js            # /api/gallery
│   │   ├── guestRoutes.js              # /api/guests
│   │   ├── guestServiceRoutes.js       # /api/guest-services
│   │   ├── housekeepingRoutes.js       # /api/housekeeping
│   │   ├── maintenanceRoutes.js        # /api/maintenance
│   │   ├── notificationRoutes.js       # /api/notifications
│   │   ├── reportRoutes.js             # /api/reports
│   │   ├── reservationRoutes.js        # /api/reservations
│   │   ├── roomRoutes.js               # /api/rooms
│   │   ├── staffRoutes.js              # /api/staff
│   │   ├── systemRoutes.js             # /api/settings
│   │   └── uploadRoutes.js             # /api/upload
│   │
│   ├── uploads/                        # Temporary upload directory (.gitkeep)
│   └── utils/
│       └── emailService.js             # Nodemailer invoice email sender
│
└── frontend/                           # React + Vite Frontend Application
    ├── .env.example                    # Frontend environment variable template (VITE_API_URL)
    ├── package.json                    # Frontend dependencies and scripts
    ├── vercel.json                     # Vercel SPA rewrite config
    ├── vite.config.js                  # Vite configuration
    ├── index.html                      # HTML template with Open Graph social preview tags
    │
    ├── public/                         # Static assets (icons, video hero, og-preview.jpg)
    │
    └── src/
        ├── main.jsx                    # React app entry point
        ├── App.jsx                     # Route definitions and layout mapping
        ├── index.css                   # Tailwind CSS styling
        ├── App.css                     # Custom component styles and animations
        ├── config/
        │   └── api.js                  # Centralized API_BASE_URL configuration
        ├── data/
        │   └── images.js               # Fallback room/gallery image constants
        │
        ├── components/                 # Reusable UI components
        │   ├── common/                 # Buttons, Badges, Toasts, Preloader, ProtectedRoute
        │   ├── dashboard/              # Sidebar, Topbar, StatCard, RoomStatusGrid
        │   └── public/                 # Navbar, Footer, RoomCard, FacilityIcon
        │
        ├── layouts/                    # Role-specific layouts
        │   ├── PublicLayout.jsx        # Public website header/footer wrapper
        │   ├── AuthLayout.jsx          # Login/Signup container
        │   ├── AdminLayout.jsx         # Admin sidebar and header layout
        │   ├── ReceptionistLayout.jsx  # Receptionist dashboard layout
        │   ├── HousekeepingLayout.jsx  # Housekeeping task layout
        │   ├── MaintenanceLayout.jsx   # Maintenance dashboard layout
        │   └── GuestLayout.jsx         # Logged-in guest portal layout
        │
        └── pages/                      # Application views
            ├── public/                 # Home, About, Rooms, RoomDetail, Gallery, Feedback, Contact, Login, Signup, NotFound
            ├── admin/                  # Overview, Staff, Rooms, Reservations, Guests, Billing, Housekeeping, Maintenance, Settings, Reports, Gallery, ServicesFeedback
            ├── receptionist/           # Overview, Reservations, Guests, Billing, RoomsView, ServiceRequests
            ├── housekeeping/           # HousekeepingDashboard, Tasks, RoomsView
            ├── maintenance/            # MaintenanceDashboard, Requests
            └── guest/                  # GuestOverview, BookRoom, MyProfile, MyBills, GuestServices
```

---

## 👥 User Roles & Access

The application features 6 user roles with protected routes and role-based permissions:

| Role | Access Scope |
| :--- | :--- |
| **Admin** | Full access to all modules, staff management, room inventory, system settings, financial reports, and gallery. |
| **Manager** | Operations oversight: rooms, reservations, staff, billing, reports, and maintenance. |
| **Receptionist** | Front-desk operations: reservations, guest check-in / check-out, live room grid, billing, and service requests. |
| **Housekeeping** | Room cleaning board, cleaning task status updates (`Pending` ➔ `In Progress` ➔ `Completed`), and maintenance escalation. |
| **Maintenance** | Room and hotel repair requests, issue priority triage, status tracking, and repair notes/costs. |
| **Guest** | Public room browsing, room booking, profile management, personal billing history, and requesting hotel services. |

---

## ⚙️ Key Modules Implemented

1. **Public Marketing Website**:
   - Home page with hotel introduction and amenities.
   - Rooms listing with price, capacity, and detail views.
   - Categorized photo gallery (Lobby, Rooms, Pool, Dining, Exterior).
   - Guest feedback and review submission.
   - User registration and login.

2. **Room Management**:
   - Add, edit, and delete hotel rooms.
   - Upload room images to Cloudinary.
   - Room status tracking: `Available`, `Reserved`, `Occupied`, `Cleaning`, `Maintenance`.

3. **Reservation & Front-Desk Operations**:
   - Create bookings with check-in and check-out dates.
   - Reservation status flow: `Pending` ➔ `Confirmed` ➔ `Checked In` ➔ `Checked Out`.
   - Automatic room status updates upon check-in (`Occupied`) and check-out (`Cleaning`).

4. **Housekeeping & Cleaning Tasks**:
   - Automatically schedules cleaning when guests check out.
   - Housekeeper updates cleaning progress.
   - Completing a task marks the room back to `Available`.

5. **Maintenance Work Orders**:
   - Report issues (AC, Plumbing, Electricity, Furniture, Internet, Other).
   - Priority levels: `Low`, `Medium`, `High`.
   - Update issue status from `Pending` to `In Progress` to `Resolved`.

6. **Billing & Invoices**:
   - Automatic calculation: `Room Rate × Nights` + additional services + tax.
   - Mark payments as `Pending` or `Paid`.
   - Download invoices as PDF (via `jsPDF` & `html2canvas`).
   - Send invoice directly to guest email (via Nodemailer).

7. **Guest Services & Amenities**:
   - Guests can order Room Service, Laundry, Transportation, or Wake-up calls.
   - Staff tracks and completes requested services.

8. **Notifications System**:
   - Real-time notification bell for staff and guests on key events (new bookings, payments, maintenance updates).

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (Local or MongoDB Atlas)
- **npm**

---

### 1. Backend Setup

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_gmail_app_password
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   CLIENT_URL=http://localhost:5173
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`.*

---

### 2. Frontend Setup

1. Open another terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. *(Optional)* Create a `.env` file in the `frontend/` directory:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`.*

---

## 📜 Available Scripts

### In `backend/`:
- `npm run dev` — Starts server with nodemon (auto-reload)
- `npm start` — Starts server with standard node

### In `frontend/`:
- `npm run dev` — Starts Vite dev server
- `npm run build` — Builds the application for production
- `npm run preview` — Locally preview the production build
- `npm run lint` — Runs oxlint code inspection

---

## 🔒 License
This project is licensed under the **ISC License**.
