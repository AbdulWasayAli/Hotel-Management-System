# 🏨 Luxury Stay - Enterprise Hotel Management System (HMS)

> A modern, full-stack, enterprise-grade Hotel Management System built with the **MERN Stack** (MongoDB, Express.js, React 19, Node.js), powered by **Vite**, **Tailwind CSS v4**, **Cloudinary**, and **Nodemailer**.

---

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Key Features & System Highlights](#-key-features--system-highlights)
3. [System Architecture & Technology Stack](#-system-architecture--technology-stack)
4. [Role-Based Access Control (RBAC) & Permissions](#-role-based-access-control-rbac--permissions)
5. [Complete Folder & Directory Structure](#-complete-folder--directory-structure)
   - [Root Directory Overview](#root-directory-overview)
   - [Backend Architecture In-Depth](#backend-architecture-in-depth)
   - [Frontend Architecture In-Depth](#frontend-architecture-in-depth)
6. [Database Schema & Data Models](#-database-schema--data-models)
7. [Complete REST API Reference](#-complete-rest-api-reference)
8. [Core Business Workflows & Lifecycles](#-core-business-workflows--lifecycles)
9. [Step-by-Step Installation & Setup](#-step-by-step-installation--setup)
10. [Environment Variables Configuration](#-environment-variables-configuration)
11. [Build, Deployment & Scripts](#-build-deployment--scripts)
12. [Contribution & License](#-contribution--license)

---

## 🌟 Project Overview

**Luxury Stay** is a comprehensive, production-ready Hotel Management Solution designed to automate and streamline the end-to-end operations of luxury hotels and hospitality businesses. 

From front-facing public guests exploring rooms and booking suites online, to receptionists handling front-desk check-ins, housekeeping teams tracking cleanings, maintenance crews resolving facility issues, and hotel executives accessing comprehensive revenue and occupancy analytics — **Luxury Stay** provides a unified, role-based ecosystem.

### Highlights:
- **6 Dedicated User Roles**: Admin, Manager, Receptionist, Housekeeping, Maintenance, and Guest.
- **Automated Operations**: Automatic room status updates when reservations transition from booking to check-in and check-out.
- **Smart Invoicing & Billing**: Calculates room charges by night, includes requested services (room service, laundry, transportation), computes configurable taxes, generates invoices, exports to PDF, and emails receipts directly to guests via Gmail SMTP.
- **Real-Time Notifications**: Global notification center alerting staff and guests about booking updates, service statuses, and room maintenance.
- **Dynamic Content Management**: Admin-controlled hotel settings, services pricing, gallery image uploads via Cloudinary, and guest review moderation.

---

## ⚡ Key Features & System Highlights

### 1. 🌐 Public Guest Website & Booking Engine
- **Hero & Marketing Landing Page**: Dynamic showcase with smooth scroll animations, facilities overview, room highlights, customer testimonials, and luxury branding.
- **Interactive Room Catalog**: Filterable room list with pricing, capacity, bed types, and real-time availability badges.
- **Room Detail View**: High-resolution gallery, amenities list, room size, price breakdown, and booking redirection.
- **Public Gallery**: Filterable photo gallery (Lobbies, Rooms, Pools, Dining, Exterior) powered by Cloudinary.
- **Customer Reviews & Feedback**: Public guest review board where visitors can leave star ratings and testimonials.
- **Authentication**: Modern login and signup forms with token-based session persistence and role-aware redirect logic.

### 2. 👑 Executive & Admin Dashboard (`/admin`)
- **Executive Analytics**: Real-time KPI counters (Total Revenue, Active Bookings, Total Guests, Room Occupancy Rate, Maintenance Issues).
- **Staff Management**: Add, update, view, activate, and deactivate staff across departments with role designations.
- **Room Inventory Control**: Add new rooms, upload room photography to Cloudinary, configure amenities, adjust pricing per night, and manage floor levels.
- **Reservation Command Center**: Complete view of all bookings; manual creation, approval, check-in, check-out, and cancellation.
- **Guest Profiles CRM**: Guest registry containing personal data, contact details, stay history, preferences, and nationality.
- **Financial & Billing Management**: Full revenue tracking, filter by Paid/Pending, manual charge additions, payment status toggles, PDF invoice generation, and email dispatch.
- **Housekeeping & Maintenance Oversight**: Inspect all room cleaning schedules and maintenance repair requests hotel-wide.
- **Hotel System Settings**: Global configuration for hotel name, currency (e.g., PKR, USD), tax rate (%), standard check-in/check-out hours, and baseline prices for additional guest services (room service, laundry, wake-up calls, transportation).
- **Analytics & Exportable Reports**: Visual charts and tables detailing occupancy rates, monthly revenue trends, service popularity, and downloadable PDF/CSV summaries.
- **Gallery Management**: Upload, categorize, toggle visibility, and delete hotel gallery assets.

### 3. 🛎️ Receptionist Front-Desk Portal (`/receptionist`)
- **Daily Operations Overview**: Live stats for today's expected check-ins, check-outs, occupied rooms, and pending service requests.
- **Instant Booking Engine**: Create walk-in reservations quickly for new or existing guests.
- **Check-In / Check-Out Workflow**: One-click check-in (marks room `Occupied`) and check-out (marks room `Cleaning` and notifies housekeeping).
- **Live Room Grid**: Visual, color-coded floor-by-floor view of every room's current state (`Available`, `Occupied`, `Reserved`, `Cleaning`, `Maintenance`).
- **Billing & Invoicing**: Generate billing statements, record cash or card payments, download branded PDF invoices, and send digital invoices to guest emails.
- **Guest Service Request Monitoring**: Track and assign incoming guest requests (room service, transport, wake-up calls).

### 4. 🧹 Housekeeping Department Portal (`/housekeeping`)
- **Cleaning Task Board**: List of rooms requiring cleaning, prioritized by `High`, `Medium`, and `Low`.
- **Status Lifecycle**: Transition tasks from `Pending` ➔ `In Progress` ➔ `Completed`.
- **Automatic Status Sync**: Marking a cleaning task as completed automatically frees the room and changes its status back to `Available`.
- **Maintenance Escalation**: Housekeeping staff can flag damaged items or facility issues directly from their dashboard to the maintenance team.
- **Rooms Matrix**: Quick lookup of room cleanliness status across all floors.

### 5. 🔧 Maintenance Department Portal (`/maintenance`)
- **Work Order Management**: View reported facility issues across categories: AC, Plumbing, Electricity, Furniture, Internet, and Other.
- **Priority Triage**: Color-coded urgency indicators (High, Medium, Low).
- **Issue Resolution Lifecycle**: Update issues through `Pending` ➔ `In Progress` ➔ `Resolved`.
- **Cost & Resolution Tracking**: Record estimated repair costs and detailed technician resolution notes.
- **Automatic Room Restoration**: Resolving a critical room issue updates the room back to `Available` or sends it to `Cleaning`.

### 6. 👤 Self-Service Guest Portal (`/guest`)
- **Personalized Guest Dashboard**: Welcome hub showing active reservations, room numbers, check-in dates, and pending bills.
- **Direct Room Booking**: Book rooms directly with immediate confirmation or reservation pending states.
- **Digital Profile**: Update personal details, contact numbers, address, and special preferences.
- **Billing & Receipts**: View itemized bills showing room rate, stay duration, extra services, taxes, and download official PDF receipts.
- **Order Additional Services**: Request on-demand amenities (Room Service, Laundry, Airport Transfer, Wake-up Call).
- **Submit Feedback**: Rate their stay and write reviews for the hotel.

### 7. 🔔 Cross-Platform Notifications & Alerts
- Global notification bell component with real-time unread badges.
- Instant notifications triggered when:
  - A reservation is confirmed, checked-in, or checked-out.
  - A bill is generated or marked as paid.
  - Housekeeping tasks are assigned or completed.
  - Maintenance requests are submitted or resolved.
  - Guest services are fulfilled.

---

## 🏗️ System Architecture & Technology Stack

```
+-------------------------------------------------------------------+
|                        LUXURY STAY SYSTEM                         |
+-------------------------------------------------------------------+
                               |
       +-----------------------+-----------------------+
       |                                               |
       v                                               v
+-------------------------------+       +-------------------------------+
|       CLIENT FRONTEND         |       |        SERVER BACKEND         |
|  React 19 + Vite + Tailwind   | <---> |    Express.js 5 + Node.js     |
+-------------------------------+       +-------------------------------+
       |                                               |
       |-- React Router DOM v7                         |-- JWT Authentication
       |-- Axios HTTP Client                           |-- Role-Based Middleware
       |-- jsPDF & html2canvas                         |-- Multer + Cloudinary
       |-- Lucide & React Icons                        |-- Nodemailer (Gmail SMTP)
       |-- Custom Toast & Preloaders                   |-- Mongoose ODM
                                                       |
                                                       v
                                        +-------------------------------+
                                        |       DATABASE STORAGE        |
                                        |     MongoDB Cloud Atlas       |
                                        +-------------------------------+
```

### Frontend Technologies:
- **Core Framework**: [React 19](https://react.dev/)
- **Build Tool & Dev Server**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Routing**: [React Router DOM v7](https://reactrouter.com/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Icons**: [React Icons](https://react-icons.github.io/react-icons/) (FontAwesome, Feather, Material Design)
- **Document Generation**: [jsPDF](https://github.com/parallax/jsPDF) and [html2canvas](https://html2canvas.hertzen.com/) for client-side invoice and report exports
- **Linting**: [Oxlint](https://oxc.rs/)

### Backend Technologies:
- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules)
- **Web Framework**: [Express.js v5](https://expressjs.com/)
- **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas) via [Mongoose v9](https://mongoosejs.com/) ODM
- **Authentication & Security**: [JSON Web Tokens (JWT)](https://jwt.io/), [Bcrypt](https://github.com/kelektiv/node.bcrypt.js) for password hashing
- **Media Uploads**: [Multer](https://github.com/expressjs/multer) & [Cloudinary v2](https://cloudinary.com/) SDK
- **Email Service**: [Nodemailer](https://nodemailer.com/) (Gmail SMTP integration)
- **Cross-Origin Handling**: [CORS](https://github.com/expressjs/cors)
- **Environment Management**: [Dotenv](https://github.com/motdotla/dotenv)
- **Development Tooling**: [Nodemon](https://nodemon.io/)

---

## 👥 Role-Based Access Control (RBAC) & Permissions

The system implements strict Role-Based Access Control on both the API server (via `roleMiddleware.js` and `authMiddleware.js`) and the React client (via `ProtectedRoute.jsx`).

| Feature / Module | Admin | Manager | Receptionist | Housekeeping | Maintenance | Guest |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Public Site & Gallery** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Guest Self-Booking & Profile** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Guest Services Ordering** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Front Desk Check-in / Check-out** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Reservation Management** | ✅ Full | ✅ Full | ✅ Full | ❌ | ❌ | 👁️ (Own) |
| **Room Inventory Management** | ✅ Full | ✅ Full | 👁️ View | 👁️ View | 👁️ View | 👁️ View |
| **Staff Directory & Activation** | ✅ Full | ✅ Full | ❌ | ❌ | ❌ | ❌ |
| **Billing & Payments** | ✅ Full | ✅ Full | ✅ Full | ❌ | ❌ | 👁️ (Own) |
| **Send Email Invoices** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Housekeeping Task Board** | ✅ | ✅ | ❌ | ✅ Full | ❌ | ❌ |
| **Maintenance Work Orders** | ✅ | ✅ | ➕ Create | ➕ Report | ✅ Full | ➕ Report |
| **System Settings (Pricing & Taxes)** | ✅ Full | 👁️ View | ❌ | ❌ | ❌ | ❌ |
| **Financial & Occupancy Reports** | ✅ Full | ✅ Full | ❌ | ❌ | ❌ | ❌ |
| **Gallery Media Uploads** | ✅ Full | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Feedback Moderation** | ✅ Full | ✅ Full | ❌ | ❌ | ❌ | ➕ Submit |

*Legend: ✅ = Full Access, 👁️ = Read Only, ➕ = Submit/Create Only, ❌ = No Access*

---

## 📁 Complete Folder & Directory Structure

```
Hotel-Management-System/
├── Hotel_Management_System_Documentation.pdf   # Complete system architecture PDF manual
├── README.md                                   # Comprehensive project documentation (this file)
│
├── backend/                                    # Express.js REST API server & database layer
│   ├── .env                                    # Environment variables (PORT, Mongo URI, JWT, Email)
│   ├── package.json                            # Backend dependencies & npm scripts
│   ├── package-lock.json                       # Exact dependency lockfile
│   ├── server.js                               # Main Express application entrypoint
│   │
│   ├── config/                                 # Third-party service configurations
│   │   ├── cloudinary.js                       # Cloudinary API credentials & client setup
│   │   ├── db.js                               # MongoDB connection setup using Mongoose
│   │   └── upload.js                           # Multer disk storage and file upload configuration
│   │
│   ├── controllers/                            # Application business logic handlers
│   │   ├── authController.js                   # Authentication (Register, Login, Token generation)
│   │   ├── billingController.js                # Invoice generation, payment records, email dispatch
│   │   ├── feedbackController.js               # Guest feedback submission & moderation
│   │   ├── galleryController.js                # Image gallery upload, category tagging, deletion
│   │   ├── guestController.js                  # Guest CRM profiles management & search
│   │   ├── guestServiceController.js           # Room service, laundry, wake-up calls & reviews
│   │   ├── housekeepingController.js           # Cleaning tasks assignment & status transitions
│   │   ├── maintenancecontroller.js            # Facility issue reporting, costs, & repairs
│   │   ├── notificationController.js           # User notifications fetching, read status, removal
│   │   ├── reportController.js                 # Revenue, occupancy, & performance analytics
│   │   ├── reservationController.js            # Booking creation, confirmation, check-in, check-out
│   │   ├── roomController.js                   # Room creation, price updates, capacity & status
│   │   ├── staffController.js                  # Staff onboarding, roles, activation/deactivation
│   │   ├── systemController.js                 # Global tax rates, currency, hours, service prices
│   │   └── uploadController.js                 # Cloudinary image upload and cloud deletion
│   │
│   ├── middleware/                             # Request interceptors & security guards
│   │   ├── authMiddleware.js                   # JWT verification & req.user attachment
│   │   └── roleMiddleware.js                   # Role-based endpoint authorization guard
│   │
│   ├── models/                                 # Mongoose Data Schemas (12 Models)
│   │   ├── Billing.js                          # Billing transactions, taxes, and service charges
│   │   ├── Feedback.js                         # Public guest ratings and testimonials
│   │   ├── GalleryImage.js                     # Hotel image gallery entries with categories
│   │   ├── Guest.js                            # Detailed guest CRM profiles (address, passport, prefs)
│   │   ├── GuestService.js                     # Service orders and internal guest reviews
│   │   ├── Housekeeping.js                     # Room cleaning tasks, priorities, and assignments
│   │   ├── maintenance.js                      # Maintenance work orders, issue types, and costs
│   │   ├── Notification.js                     # In-app notifications with types and target links
│   │   ├── Reservation.js                      # Room booking dates, check-in/out states, guest link
│   │   ├── Room.js                             # Room numbers, types, prices, amenities, statuses
│   │   ├── SystemSetting.js                    # Hotel global configuration & service price list
│   │   └── User.js                             # Auth credentials, contact info, and system role
│   │
│   ├── routes/                                 # Express API endpoint definitions
│   │   ├── authRoutes.js                       # /api/auth
│   │   ├── billingRoutes.js                    # /api/billing
│   │   ├── feedbackRoutes.js                   # /api/feedback
│   │   ├── galleryRoutes.js                    # /api/gallery
│   │   ├── guestRoutes.js                      # /api/guests
│   │   ├── guestServiceRoutes.js               # /api/guest-services
│   │   ├── housekeepingRoutes.js               # /api/housekeeping
│   │   ├── maintenanceRoutes.js                # /api/maintenance
│   │   ├── notificationRoutes.js               # /api/notifications
│   │   ├── reportRoutes.js                     # /api/reports
│   │   ├── reservationRoutes.js                # /api/reservations
│   │   ├── roomRoutes.js                       # /api/rooms
│   │   ├── staffRoutes.js                      # /api/staff
│   │   ├── systemRoutes.js                     # /api/settings
│   │   └── uploadRoutes.js                     # /api/upload
│   │
│   ├── uploads/                                # Temporary local directory for Multer file uploads
│   └── utils/                                  # Shared utility helpers
│       └── emailService.js                     # Nodemailer transporter & HTML invoice email dispatcher
│
└── frontend/                                   # React 19 + Vite Single Page Application (SPA)
    ├── .gitignore                              # Git exclusion rules
    ├── .oxlintrc.json                          # Oxlint linter configuration
    ├── index.html                              # Main HTML template entry
    ├── package.json                            # Frontend dependencies & Vite scripts
    ├── package-lock.json                       # Exact frontend dependency lockfile
    ├── vite.config.js                          # Vite configuration with React & Tailwind plugins
    │
    ├── public/                                 # Static browser assets (favicons, icons)
    ├── assets/                                 # Build assets
    ├── dist/                                   # Production-ready compiled build output
    │
    └── src/                                    # React application source code
        ├── App.css                             # Global animation keyframes and layout utilities
        ├── App.jsx                             # Application router, role-based layout mounting
        ├── index.css                           # Tailwind CSS v4 imports & theme customization
        ├── main.jsx                            # React root rendering entrypoint
        │
        ├── assets/                             # Local images and graphic assets
        │
        ├── components/                         # Modular, reusable UI components
        │   ├── common/                         # Shared UI primitives across public & dashboards
        │   │   ├── AuthField.jsx               # Form inputs with error labels for auth screens
        │   │   ├── Badge.jsx                   # Status pill component (Available, Cleaning, etc.)
        │   │   ├── Button.jsx                  # Primary, secondary, outline & danger buttons
        │   │   ├── CountUp.jsx                 # Animated statistical counter for dashboards
        │   │   ├── Crest.jsx                   # Luxury Stay brand logo / hotel insignia SVG
        │   │   ├── NotificationBell.jsx        # Topbar bell icon with dropdown list & read states
        │   │   ├── PasswordInput.jsx           # Password input with show/hide toggle icon
        │   │   ├── Preloader.jsx               # Luxury page transition spinner
        │   │   ├── ProtectedRoute.jsx          # Route guard checking JWT token & authorized role
        │   │   ├── Reveal.jsx                  # Scroll reveal animation wrapper
        │   │   ├── ScrollToTop.jsx             # Auto-scrolls page to top on route navigation
        │   │   └── Toast.jsx                   # Dynamic toast alert provider (Success, Error, Info)
        │   │
        │   ├── dashboard/                      # Dashboard-specific layout components
        │   │   ├── Card.jsx                    # Elevated card container with headers and footers
        │   │   ├── DashboardLayout.jsx         # Generic base dashboard wrapper
        │   │   ├── FormField.jsx               # Standardized dashboard form input field
        │   │   ├── PageHeader.jsx              # Dashboard section header with action buttons
        │   │   ├── RoomStatusGrid.jsx          # Visual interactive grid of all room statuses
        │   │   ├── Sidebar.jsx                 # Dynamic responsive sidebar matching current role
        │   │   ├── StatCard.jsx                # Dashboard statistical KPI metric widget
        │   │   └── Topbar.jsx                  # Dashboard top navbar with profile and notifications
        │   │
        │   └── public/                         # Components used exclusively on the public website
        │       ├── FacilityIcon.jsx            # SVG facility symbols (WiFi, Pool, Spa, Bar)
        │       ├── Footer.jsx                  # Public site footer with links and newsletter
        │       ├── Navbar.jsx                  # Public luxury header with sticky navigation & auth CTA
        │       ├── PageHero.jsx                # High-impact hero banner for inner pages
        │       ├── RoomCard.jsx                # Visual room listing card with price and booking CTA
        │       └── SectionHeading.jsx          # Elegant section title with subtitles and dividers
        │
        ├── data/                               # Static mock data & fallback image lists
        │   └── images.js                       # Hotel photography URLs, banners, and fallbacks
        │
        ├── layouts/                            # Layout wrappers managing route structures
        │   ├── AdminLayout.jsx                 # Shell for Admin & Manager portals (Sidebar + Topbar)
        │   ├── AuthLayout.jsx                  # Clean container for Login and Signup views
        │   ├── GuestLayout.jsx                 # Shell for logged-in Guest portal
        │   ├── HousekeepingLayout.jsx          # Shell for Housekeeping staff dashboard
        │   ├── MaintenanceLayout.jsx           # Shell for Maintenance team dashboard
        │   ├── PublicLayout.jsx                # Header + Content + Footer shell for website
        │   └── ReceptionistLayout.jsx          # Shell for Front-Desk Receptionist portal
        │
        └── pages/                              # Page views mapped to client routes (38 Pages)
            │
            ├── admin/                          # Executive & Administration Management
            │   ├── AdminOverview.jsx           # Master KPI dashboard with real-time statistics
            │   ├── AdminReports.jsx            # Financial, occupancy & service analytics & export
            │   ├── BillingManagement.jsx       # View all bills, filter status, export PDFs, send mail
            │   ├── GalleryManagement.jsx       # Upload new hotel photos, categorize, & delete
            │   ├── GuestManagement.jsx         # Complete guest CRM records and booking history
            │   ├── HousekeepingOverview.jsx    # Hotel-wide cleaning monitoring and scheduling
            │   ├── MaintenanceOverview.jsx     # Master maintenance log and cost auditing
            │   ├── ReservationManagement.jsx   # Create, confirm, check-in, check-out reservations
            │   ├── RoomManagement.jsx          # Create and update rooms, upload photos, set rates
            │   ├── ServicesFeedback.jsx        # Review guest service requests and customer feedback
            │   ├── StaffManagement.jsx         # Employee directory, onboarding, and deactivations
            │   └── SystemSettings.jsx          # Hotel global settings, tax rates, and service fees
            │
            ├── guest/                          # Self-Service Guest Portal
            │   ├── BookRoom.jsx                # Guest room booking interface with date pickers
            │   ├── GuestOverview.jsx           # Guest home hub: active bookings & current bills
            │   ├── GuestServices.jsx           # Request room service, laundry, wake-up calls
            │   ├── MyBills.jsx                 # Itemized invoice viewing and PDF downloading
            │   └── MyProfile.jsx               # Edit contact details, address, and stay preferences
            │
            ├── housekeeping/                   # Housekeeping Department
            │   ├── HousekeepingDashboard.jsx   # Quick stats: pending vs clean rooms, daily tasks
            │   ├── RoomsView.jsx               # Visual floor map of cleaning statuses
            │   └── Tasks.jsx                   # Interactive cleaning task list with status toggles
            │
            ├── maintenance/                    # Maintenance Department
            │   ├── MaintenanceDashboard.jsx    # Breakdown of pending repairs by priority
            │   └── Requests.jsx                # Manage work orders, update notes, set costs
            │
            ├── public/                         # Public Marketing & Authentication Pages
            │   ├── About.jsx                   # Hotel story, luxury philosophy, and team
            │   ├── Contact.jsx                 # Inquiry form, location map, and contact info
            │   ├── Feedback.jsx                # Interactive review submission form & testimonials
            │   ├── Gallery.jsx                 # Filterable luxury photography showcase
            │   ├── Home.jsx                    # Primary landing page with room highlights & amenities
            │   ├── Login.jsx                   # Multi-role authentication login form
            │   ├── NotFound.jsx                # Custom luxury 404 Error page with return link
            │   ├── RoomDetail.jsx              # Comprehensive single room overview and booking CTA
            │   ├── Rooms.jsx                   # Filterable room browsing catalog
            │   └── Signup.jsx                  # Guest account creation form
            │
            └── receptionist/                   # Front-Desk Receptionist Portal
                ├── Billing.jsx                 # Front-desk billing, payments, and invoice creation
                ├── Guests.jsx                  # Quick guest directory lookup & walk-in registration
                ├── ReceptionistOverview.jsx    # Daily operations summary: check-ins & check-outs
                ├── Reservations.jsx            # Front-desk reservation management & check-in actions
                ├── RoomsView.jsx               # Real-time room occupancy grid
                └── ServiceRequests.jsx         # Monitor and dispatch requested guest services
```

---

## 🗄️ Database Schema & Data Models

All data models are built using **Mongoose** schemas with strict typing, validation, default values, and relational references.

### 1. `User.js`
Represents all system users (staff, admins, managers, and guests).
```javascript
{
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // Bcrypt hashed
  phone: { type: String, required: true },
  role: { 
    type: String, 
    enum: ["admin", "manager", "receptionist", "housekeeping", "maintenance", "guest"], 
    default: "guest" 
  },
  isActive: { type: Boolean, default: true },
  timestamps: true
}
```

### 2. `Room.js`
Represents hotel rooms and physical suites.
```javascript
{
  roomNumber: { type: String, required: true, unique: true, trim: true },
  roomType: { type: String, enum: ["Single", "Double", "Deluxe", "Suite"], required: true },
  pricePerNight: { type: Number, required: true },
  capacity: { type: Number, required: true },
  floor: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ["Available", "Reserved", "Occupied", "Cleaning", "Maintenance"], 
    default: "Available" 
  },
  description: { type: String, trim: true },
  image: { type: String, trim: true }, // Cloudinary URL
  bedType: { type: String, trim: true },
  amenities: [{ type: String, trim: true }],
  size: { type: Number }, // in sq. ft
  timestamps: true
}
```

### 3. `Reservation.js`
Tracks bookings, dates, and stay statuses.
```javascript
{
  guest: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ["Pending", "Confirmed", "Checked In", "Checked Out", "Cancelled"], 
    default: "Pending" 
  },
  timestamps: true
}
```

### 4. `Billing.js`
Itemized invoices, room charges, additional services, and taxes.
```javascript
{
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation", required: true },
  roomRate: { type: Number, required: true },
  durationOfStay: { type: Number, required: true }, // in nights
  roomCharges: { type: Number, required: true }, // roomRate * duration
  additionalServices: [
    {
      name: { type: String, required: true },
      amount: { type: Number, required: true }
    }
  ],
  additionalServicesTotal: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  taxRate: { type: Number, default: 0 }, // percentage
  taxAmount: { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
  timestamps: true
}
```

### 5. `Guest.js`
CRM guest profiles linked to user accounts.
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  nationality: { type: String, trim: true, default: "" },
  preferences: { type: String, trim: true, default: "" },
  isActive: { type: Boolean, default: true },
  timestamps: true
}
```

### 6. `Housekeeping.js`
Cleaning schedule and task assignments.
```javascript
{
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  assignedStaff: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  cleaningDate: { type: Date, required: true, default: Date.now },
  cleaningTime: { type: String, required: true, default: "12:00" },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  notes: { type: String, trim: true, default: "" },
  isMaintenanceIssue: { type: Boolean, default: false },
  maintenanceReference: { type: mongoose.Schema.Types.ObjectId, ref: "Maintenance", default: null },
  timestamps: true
}
```

### 7. `maintenance.js`
Facility and room repair requests.
```javascript
{
  roomNumber: { type: String, required: true },
  issueType: { 
    type: String, 
    enum: ["AC", "Plumbing", "Electricity", "Furniture", "Internet", "Other"], 
    required: true 
  },
  description: { type: String, required: true },
  reportedBy: { type: String, required: true },
  assignedStaff: { type: String, required: true },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  status: { type: String, enum: ["Pending", "In Progress", "Resolved"], default: "Pending" },
  estimatedCost: { type: Number, default: 0 },
  resolutionNotes: { type: String, default: "" },
  timestamps: true
}
```

### 8. `GuestService.js`
On-demand guest amenities, food orders, and post-stay reviews.
```javascript
{
  guest: { type: mongoose.Schema.Types.ObjectId, ref: "Guest", required: true },
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation", required: true },
  serviceType: { type: String, enum: ["Room Service", "Wake-up Call", "Transportation", "Laundry", "Other"] },
  description: { type: String, trim: true },
  price: { type: Number, default: 0 },
  serviceStatus: { type: String, enum: ["Pending", "In Progress", "Completed", "Cancelled"], default: "Pending" },
  rating: { type: Number, min: 1, max: 5 },
  review: { type: String, trim: true },
  isFeedback: { type: Boolean, default: false },
  timestamps: true
}
```

### 9. `Notification.js`
In-app notification system.
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  type: { type: String, enum: ["booking", "maintenance", "billing", "service", "general"], default: "general" },
  read: { type: Boolean, default: false },
  link: { type: String, default: "" },
  timestamps: true
}
```

### 10. `SystemSetting.js`
Hotel-wide default configurations.
```javascript
{
  hotelName: { type: String, required: true, default: "LuxuryStay Hospitality" },
  taxRate: { type: Number, required: true, default: 10 }, // percentage
  currency: { type: String, default: "PKR" },
  checkInTime: { type: String, default: "14:00" },
  checkOutTime: { type: String, default: "12:00" },
  servicePrices: {
    roomService: { type: Number, default: 1000 },
    wakeUpCall: { type: Number, default: 0 },
    transportation: { type: Number, default: 1500 },
    laundry: { type: Number, default: 800 },
    other: { type: Number, default: 500 }
  },
  timestamps: true
}
```

### 11. `Feedback.js`
Public testimonials displayed on the marketing landing page.
```javascript
{
  name: { type: String, required: true, trim: true },
  role: { type: String, default: "Guest", trim: true },
  text: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  isActive: { type: Boolean, default: true },
  timestamps: true
}
```

### 12. `GalleryImage.js`
Hotel image assets with category tags.
```javascript
{
  imageUrl: { type: String, required: true },
  category: { type: String, enum: ["Room", "Lobby", "Pool", "Dining", "Exterior", "Other"], default: "Other" },
  isActive: { type: Boolean, default: true },
  timestamps: true
}
```

---

## 📡 Complete REST API Reference

### Base URL: `http://localhost:5000/api`

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token + user details |

### 2. Rooms Management (`/api/rooms`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/rooms/public` | Public | List all rooms for public browsing |
| `GET` | `/api/rooms/public/:id` | Public | Get single room details for public view |
| `GET` | `/api/rooms` | Protected | Get all rooms with full internal details |
| `GET` | `/api/rooms/:id` | Protected | Get single room by ID |
| `POST` | `/api/rooms` | Admin, Manager | Create a new room with amenities & pricing |
| `PUT` | `/api/rooms/:id` | Admin, Manager | Update room details, rates, or status |
| `DELETE` | `/api/rooms/:id` | Admin, Manager | Remove a room from inventory |

### 3. Reservations (`/api/reservations`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reservations` | Admin, Manager, Receptionist, Guest | Create a new room reservation |
| `GET` | `/api/reservations` | Admin, Manager, Receptionist, Guest | Get reservations (guests only see their own) |
| `GET` | `/api/reservations/:id` | Admin, Manager, Receptionist, Guest | Get reservation details |
| `PUT` | `/api/reservations/:id` | Admin, Manager, Receptionist | Update reservation dates or details |
| `DELETE` | `/api/reservations/:id` | Admin, Manager | Delete reservation |
| `PUT` | `/api/reservations/:id/confirm` | Admin, Manager, Receptionist | Confirm a pending reservation |
| `PUT` | `/api/reservations/:id/checkin` | Admin, Manager, Receptionist | Check in guest (marks room as Occupied) |
| `PUT` | `/api/reservations/:id/checkout` | Admin, Manager, Receptionist | Check out guest (marks room as Cleaning) |

### 4. Billing & Invoices (`/api/billing`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/billing` | Admin, Manager, Receptionist | Generate an itemized bill for a stay |
| `GET` | `/api/billing` | Admin, Manager, Receptionist, Guest | List billing records (guests see their own) |
| `GET` | `/api/billing/:id` | Admin, Manager, Receptionist, Guest | Retrieve single invoice details |
| `PUT` | `/api/billing/:id/payment` | Admin, Manager, Receptionist | Update payment status (Pending ➔ Paid) |
| `POST` | `/api/billing/:id/send-invoice` | Admin, Manager, Receptionist | Email HTML invoice directly to guest |

### 5. Staff Management (`/api/staff`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/staff` | Admin, Manager | Register a new staff member |
| `GET` | `/api/staff` | Admin, Manager, Housekeeping | Fetch all staff members |
| `GET` | `/api/staff/:id` | Admin, Manager | Fetch staff member details |
| `PUT` | `/api/staff/:id` | Admin, Manager | Update staff details, email, or role |
| `DELETE` | `/api/staff/:id` | Admin, Manager | Soft delete / deactivate staff (`isActive=false`) |
| `PUT` | `/api/staff/:id/activate` | Admin, Manager | Reactivate staff account (`isActive=true`) |

### 6. Guest CRM Profiles (`/api/guests`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/guests` | Admin, Manager, Receptionist | Create a new guest profile |
| `GET` | `/api/guests` | Admin, Manager, Receptionist | Retrieve all guest profiles |
| `GET` | `/api/guests/available-users` | Admin, Manager, Receptionist | List registered guest accounts without profiles |
| `GET` | `/api/guests/:id` | Admin, Manager, Receptionist | Retrieve a single guest profile |
| `PUT` | `/api/guests/:id` | Admin, Manager, Receptionist | Update guest profile information |
| `DELETE` | `/api/guests/:id` | Admin, Manager | Delete guest profile |

### 7. Housekeeping Operations (`/api/housekeeping`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/housekeeping` | Admin, Manager, Housekeeping, Maint. | Create new cleaning task |
| `GET` | `/api/housekeeping` | Admin, Manager, Housekeeping | Get all cleaning tasks |
| `GET` | `/api/housekeeping/:id` | Admin, Manager, Housekeeping | Get specific task details |
| `PUT` | `/api/housekeeping/:id` | Admin, Manager, Housekeeping, Maint. | Update task status or cleaning notes |
| `DELETE` | `/api/housekeeping/:id` | Admin, Manager | Remove cleaning task |

### 8. Maintenance Work Orders (`/api/maintenance`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/maintenance` | Admin, Manager, Recep, Maint, Guest | Report a facility or room maintenance issue |
| `GET` | `/api/maintenance` | Admin, Manager, Maintenance, Housek. | List all maintenance requests |
| `GET` | `/api/maintenance/:id` | Admin, Manager, Maintenance | Get maintenance request details |
| `PUT` | `/api/maintenance/:id` | Admin, Manager, Maintenance | Update issue details, notes, or costs |
| `PUT` | `/api/maintenance/:id/status` | Admin, Manager, Maintenance | Update status (Pending ➔ In Progress ➔ Resolved) |
| `DELETE` | `/api/maintenance/:id` | Admin, Manager | Delete maintenance work order |

### 9. Guest Services & Internal Feedback (`/api/guest-services`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/guest-services/service` | Guest | Request an extra service (Room service, etc.) |
| `POST` | `/api/guest-services/feedback` | Guest | Submit stay review and rating |
| `GET` | `/api/guest-services` | Protected | List requested services and feedback |
| `PUT` | `/api/guest-services/:id/status` | Admin, Manager, Recep, Housek. | Update service status (Completed, etc.) |
| `PUT` | `/api/guest-services/:id/cancel` | Admin, Manager, Recep, Guest | Cancel a service request |

### 10. System Settings (`/api/settings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/settings` | Admin, Manager | Get hotel settings, tax rates, & service prices |
| `PUT` | `/api/settings` | Admin Only | Update hotel configuration & tax percentages |

### 11. Reports & Analytics (`/api/reports`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports` | Admin, Manager | Fetch revenue, occupancy rate, and KPIs |

### 12. Notifications (`/api/notifications`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Protected | Fetch current user notifications |
| `GET` | `/api/notifications/unread-count` | Protected | Get count of unread notifications |
| `PUT` | `/api/notifications/:id/read` | Protected | Mark single notification as read |
| `PUT` | `/api/notifications/read-all` | Protected | Mark all user notifications as read |
| `DELETE` | `/api/notifications/:id` | Protected | Delete notification |

### 13. Gallery Management (`/api/gallery`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/gallery` | Public | List active gallery images for visitors |
| `GET` | `/api/gallery/admin` | Admin | Get all images including inactive ones |
| `POST` | `/api/gallery/admin` | Admin | Save new gallery image with category tag |
| `PUT` | `/api/gallery/admin/:id` | Admin | Update image category or active state |
| `DELETE` | `/api/gallery/admin/:id` | Admin | Delete image from gallery |

### 14. Public Testimonials & Feedback (`/api/feedback`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/feedback` | Public | Submit visitor testimonial |
| `GET` | `/api/feedback/public` | Public | Get approved testimonials for landing page |
| `GET` | `/api/feedback` | Protected | Get all feedbacks for admin moderation |
| `PUT` | `/api/feedback/:id/toggle` | Protected | Approve/hide review (`isActive` toggle) |
| `DELETE` | `/api/feedback/:id` | Protected | Delete feedback |

### 15. File Uploads (`/api/upload`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/upload` | Protected | Upload image to Cloudinary (returns URL) |
| `DELETE` | `/api/upload/:public_id` | Protected | Delete asset from Cloudinary |

---

## 🔄 Core Business Workflows & Lifecycles

### 1. Reservation & Room Status Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Pending: Guest Books Online
    Pending --> Confirmed: Front Desk / Admin Confirms
    Pending --> Cancelled: Cancelled by Guest/Staff
    Confirmed --> CheckedIn: Guest Arrives & Checks In
    note right of CheckedIn
      Room Status automatically 
      switches to "Occupied"
    end note
    CheckedIn --> CheckedOut: Guest Departs & Checks Out
    note right of CheckedOut
      1. Room Status switches to "Cleaning"
      2. Automated Housekeeping Task Created
    end note
    CheckedOut --> [*]
```

### 2. Housekeeping & Room Cleanliness Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Pending: Room Checked Out / Scheduled
    Pending --> InProgress: Cleaning Staff Starts Work
    InProgress --> Completed: Cleaning Completed
    note right of Completed
      Room Status automatically 
      switches to "Available"
    end note
    Completed --> [*]
    InProgress --> MaintenanceIssue: Housekeeper finds broken AC/Plumbing
    MaintenanceIssue --> MaintenanceWorkOrder: Automated Maintenance Ticket Created
```

### 3. Billing & Invoicing Workflow
1. **Stay Calculation**: `Room Charges = (Room Price Per Night) × (Nights of Stay)`.
2. **Service Add-ons**: Any extra guest services ordered (food, laundry, transfers) are automatically tabulated.
3. **Tax Computation**: System applies configured hotel tax rate (e.g., 10%) on total charges.
4. **Checkout**: Receptionist reviews the itemized bill, marks payment as `Paid` via Cash/Card.
5. **PDF & Email**: Bill is rendered as a luxury branded PDF and dispatched directly to the guest's email inbox using Nodemailer.

---

## 🚀 Step-by-Step Installation & Setup

### Prerequisites
Make sure you have the following installed on your machine:
- **Node.js**: v18.0.0 or higher ([Download Node.js](https://nodejs.org/))
- **npm**: v9.0.0 or higher
- **MongoDB**: A free MongoDB Atlas cluster ([MongoDB Atlas](https://www.mongodb.com/atlas)) or local MongoDB service
- **Cloudinary Account**: For cloud image storage ([Cloudinary](https://cloudinary.com/))
- **Gmail Account with App Password**: For sending invoices via Nodemailer ([Google App Passwords Guide](https://support.google.com/accounts/answer/185833))

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/your-username/Hotel-Management-System.git
cd Hotel-Management-System
```

---

### Step 2: Backend Configuration & Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install all required backend packages:
   ```bash
   npm install
   ```

3. Create your `.env` file inside `backend/`:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key_here
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_16_character_gmail_app_password
   ```

4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server will start on `http://localhost:5000` and connect to MongoDB.*

---

### Step 3: Frontend Configuration & Setup

1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```

2. Install all frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The client application will start at `http://localhost:5173`.*

---

### Step 4: Initial System Bootstrapping

1. Open `http://localhost:5173` in your web browser.
2. Navigate to **Signup** (`/signup`) and register your initial administrative account.
3. In MongoDB Compass or Atlas, update your user document's `role` field from `"guest"` to `"admin"`.
4. Log back in to access the full **Admin Dashboard** at `/admin`.
5. Under `/admin/settings`, configure your hotel name, tax rates, currency, and service fees.
6. Under `/admin/rooms`, add your initial hotel room inventory.

---

## 🔐 Environment Variables Configuration

### `backend/.env`
| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `PORT` | Optional | Port on which Express server listens | `5000` |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster0.mongodb.net/hotel_db` |
| `JWT_SECRET` | **Yes** | Secret key used to sign JWT tokens | `complex_random_secret_token_123` |
| `EMAIL_USER` | **Yes** | Gmail address for sending invoice emails | `luxuryhotel@gmail.com` |
| `EMAIL_PASS` | **Yes** | 16-character Google App Password | `abcd efgh ijkl mnop` |

> ⚠️ **Security Notice**: Never commit your `.env` file with live credentials to version control. Keep `.env` included in `.gitignore`.

---

## 🛠️ Build, Deployment & Scripts

### Backend Scripts (`backend/package.json`):
```bash
# Start development server with live reload
npm run dev

# Start standard Node.js server
npm start
```

### Frontend Scripts (`frontend/package.json`):
```bash
# Start Vite local development server
npm run dev

# Build production bundle with minification
npm run build

# Preview production build locally
npm run preview

# Run Oxlint static code analysis
npm run lint
```

---

## 🎨 UI/UX Design System

- **Color Palette**: Sophisticated dark & luxury hospitality theme (Slate / Amber / Gold / Emerald / Neutral tones).
- **Typography**: Crisp, modern sans-serif typography paired with high-contrast text hierarchies.
- **Glassmorphism & Modals**: Frosted translucent backdrops, animated dropdowns, and intuitive dialogs.
- **Micro-Interactions**: Smooth hover effects, badge animations, preloader transitions, and real-time counter animations (`CountUp.jsx`).
- **Responsive Layout**: Designed for high accessibility across Desktop monitors, Laptops, Tablets, and Mobile screens.

---

## 📄 Documentation PDF

A full architectural documentation manual is included directly in the root directory:
- 📖 [Hotel_Management_System_Documentation.pdf](file:///d:/Hotel-Management-System/Hotel_Management_System_Documentation.pdf)

---

## 🤝 Contribution & Support

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📜 License

This project is licensed under the **ISC License**. Free to use and customize for educational, portfolio, and commercial hospitality management projects.
