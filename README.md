# FindBack — ASTU Campus Lost & Found System

**FindBack** is a full-stack campus Lost & Found management web application built for **Adama Science and Technology University (ASTU)**. It connects students and campus administrators through a centralized, moderated registry for reporting missing belongings, logging found items, verifying ownership claims, and tracking successful returns.

---

## What Problems FindBack Resolves

Campus lost-and-found processes typically rely on scattered social media posts, physical notice boards, or unverified handoffs. FindBack solves these issues through structured workflows:

1. **Centralized Public Registry**
   - Approved **Lost Items** (`/lost-items`) and **Found Items** (`/found-items`) are published in a searchable, category-filtered directory accessible across campus.
   - Returned found items remain visible on the public Found Items registry as resolved records unless explicitly hidden by an administrator.
2. **Moderation & Authenticity**
   - Every student-submitted lost or found report starts as `pending` and requires administrator approval before appearing publicly, preventing spam or duplicate listings.
   - Abuse and suspicious post reporting (`/api/abuse-reports`) allows users to flag questionable listings for admin review.
3. **Structured Ownership Verification & Multi-Claim Support**
   - Multiple students can submit claims (with descriptions and up to 5 uploaded evidence files) for the same found item.
   - Submitting a claim automatically updates the found item status to `claimed` and tracks the live request count (`{N} Claimed`) while keeping the item visible during admin review.
   - Admins can request additional verification evidence (`request-verification`), approve/reject claims, and confirm final physical return (`confirm-return`).
4. **Role-Based Access & Accountability**
   - Separate guarded experiences for **Guests/Public**, **Students** (`StudentGuard` / `studentOnly`), and **Administrators** (`AdminGuard` / `adminOnly`).
   - Full **Activity Logs** track administrative moderation, user role promotions/demotions, visibility changes, and item deletions.
5. **Real-Time Status Notifications & Direct Support**
   - Database-backed notifications keep students and admins informed on report approvals, rejections, claims, verification requests, and contact replies.
   - Direct Admin Support (`/contact`) lets users send inquiries directly to campus administrators with admin reply tracking.

---

## Tech Stack

### Frontend (`client/`)
- **Framework & Language:** React `^18.3.1`, TypeScript `^5.7.2` (with `.tsx` and `.jsx` pages)
- **Build Tool & Dev Server:** Vite `^6.0.3` (`@vitejs/plugin-react` `^4.3.4`)
- **Routing:** React Router DOM `^7.18.5`
- **Styling:** Tailwind CSS `^3.4.17`, PostCSS `^8.4.49`, Autoprefixer `^10.4.20`, custom CSS glassmorphism & diagonal View Transitions Light/Dark theme animations
- **Icons:** Lucide React `^1.16.0`

### Backend (`server/`)
- **Runtime & Framework:** Node.js, Express `^4.22.3`, TypeScript `^5.7.2`
- **Database & ODM:** MongoDB with Mongoose `^9.11.4`
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken` `^9.0.3`), `bcryptjs` `^3.0.3`, `cors` `^2.8.6`, `cookie-parser` `^1.4.7`, `dotenv` `^16.6.1`
- **Validation & File Uploads:** `express-validator` `^7.3.2`, `multer` `^2.5.0`, `cloudinary` `^2.11.0`
- **Dev Tooling:** `ts-node` `^10.9.2`, `nodemon` `^3.1.9`

---

## System Structure

### Root Workspace
```text
Lost-and-found-system/
├── client/          # React + Vite + TypeScript frontend
├── server/          # Express + Mongoose + TypeScript REST API
├── docs/            # Project documentation (API_DOCUMENTATION.md, DATABASE_DESIGN.md, SRS.md, SYSTEM_WORKFLOW.md)
├── package.json     # Root workspace helper scripts ("client", "server")
└── README.md
```

### Frontend Structure (`client/src/`)
```text
client/src/
├── App.tsx                                  # Root router, route guards, scroll/hash handling, ThemeProvider
├── main.tsx                                 # React entry point
├── index.css                                # Global styles, Tailwind directives, theme & entrance transitions
├── assets/                                  # Static assets (e.g., images/campus-gate.jpg)
├── context/
│   ├── ThemeContext.tsx                     # Light/Dark mode state & diagonal View Transition API toggle
│   └── useTheme.ts                          # Hook to consume ThemeContext
├── services/                                # Typed API client & domain service modules
│   ├── api.ts                               # Base API request wrapper
│   ├── authService.ts                       # Login, register, session verification, local auth storage
│   ├── lostItemService.ts                   # Lost items CRUD & student report fetching
│   ├── foundItemService.ts                  # Found items CRUD & student turn-in fetching
│   ├── claimService.ts                      # Claim/match creation, evidence upload, replies
│   ├── notificationService.ts               # Live notification sync, read/delete actions
│   ├── abuseReportService.ts                # Abuse report submission
│   ├── contactService.ts                    # Direct support message API calls
│   └── adminService.ts                      # Admin stats, moderation, visibility toggles, users, categories, locations, logs
├── components/
│   ├── about/
│   │   └── ReturnItemIllustration.tsx       # Custom theme-aware SVG illustration for About section
│   ├── admin/
│   │   ├── AdminGuard.tsx                   # Restricts routes to authenticated admins
│   │   ├── AdminLayout.tsx                  # Admin shell (sidebar, topbar, notification dropdown)
│   │   ├── AdminSidebar.tsx                 # Admin navigation links
│   │   ├── AdminNotificationOverlay.tsx     # Admin notification toast/overlay
│   │   ├── StatisticsCard.tsx               # Reusable KPI metric card
│   │   └── charts/
│   │       ├── ItemStatusPieChart.tsx       # Status distribution chart
│   │       ├── LostVsFoundBarChart.tsx      # Lost vs Found comparison chart
│   │       └── RecoveryTrendLineChart.tsx   # Recovery trends over time
│   ├── claims/
│   │   ├── ClaimCard.tsx                    # Claim summary card
│   │   └── ClaimForm.tsx                    # Claim / Found-match submission & evidence uploader
│   ├── common/
│   │   ├── AnimatedModal.tsx                # Animated modal wrapper
│   │   ├── AuthRequiredModal.tsx            # Prompt shown to unauthenticated visitors
│   │   ├── Footer.tsx                       # Site footer
│   │   ├── GuestOnlyRoute.tsx               # Redirects admin away from public/guest-only routes
│   │   ├── ItemDetails.tsx                  # Shared item detail formatter helpers
│   │   ├── ItemDetailsModal.tsx             # Unified Lost/Found detail modal with Claim/Match/Abuse triggers
│   │   ├── Loader.tsx                       # Loading indicator
│   │   ├── LogoutConfirmModal.tsx           # Logout confirmation dialog
│   │   ├── Navbar.tsx                       # Public & student top navigation bar
│   │   ├── NotificationDropdown.tsx         # Live polling notification bell dropdown
│   │   ├── PlexusBackground.tsx             # Interactive canvas background
│   │   ├── ProtectedRoute.tsx               # Generic authenticated route guard
│   │   ├── ReportAbuseModal.tsx             # Report suspicious/abusive post modal
│   │   └── Sidebar.tsx                      # Mobile/auxiliary navigation drawer
│   ├── contact/
│   │   └── DirectSupportIllustration.tsx    # Custom theme-aware SVG illustration for Contact page
│   ├── found-items/
│   │   ├── FoundItemCard.tsx                # Found item display card
│   │   ├── FoundItemForm.tsx                # Found item reporting form
│   │   └── FoundItemList.tsx                # Found item grid wrapper
│   ├── lost-items/
│   │   ├── LostItemCard.tsx                 # Lost item display card
│   │   ├── LostItemForm.tsx                 # Lost item reporting form
│   │   └── LostItemList.tsx                 # Lost item grid wrapper
│   └── student/
│       └── StudentGuard.tsx                 # Restricts routes to authenticated non-admin students
└── pages/
    ├── auth/
    │   ├── Login.tsx                        # Sign-in page
    │   └── Register.tsx                     # Student registration page
    ├── public/
    │   ├── Home.tsx                         # Landing page, search, recent items, workflow overview
    │   ├── LostItems.jsx                    # Official ASTU Lost Items Directory & reporting modal
    │   ├── FoundItems.jsx                   # Official ASTU Found Items Registry & reporting modal
    │   ├── About.tsx                        # About FindBack page
    │   ├── Contact.tsx                      # Direct Admin Support & user message history
    │   └── ReportItem.jsx                   # Standalone report launcher
    ├── student/
    │   ├── Profile.tsx                      # Student profile, password change, account management
    │   ├── MyClaims.tsx                     # Submitted claims, verification evidence replies, status tracking
    │   ├── MyReports.tsx                    # Student's submitted lost & found reports
    │   ├── Notifications.tsx                # Student notification list view
    │   ├── ItemDetails.tsx                  # Student item detail view
    │   ├── ReportFoundItem.tsx              # Dedicated found item report view
    │   ├── ReportLostItem.tsx               # Dedicated lost item report view
    │   └── StudentDashboard.tsx             # Student workspace view
    └── admin/
        ├── AdminDashboard.tsx               # Live DB overview stats & analytics charts
        ├── ManageUsers.tsx                  # User list, student/admin role promotion/demotion, deletion
        ├── ManageLostItems.tsx              # Approve, reject, confirm return, hide/show, delete lost items
        ├── ManageFoundItems.tsx             # Approve, reject, confirm return, hide/show, delete found items
        ├── ManageClaims.tsx                 # Review claims, request verification evidence, approve/reject/complete
        ├── ManageCategories.tsx             # Item category CRUD
        ├── ManageLocations.tsx              # Campus location CRUD
        ├── AbuseReports.tsx                 # Moderation queue for reported posts
        ├── ContactMessages.tsx              # Direct user inquiries & admin replies
        ├── ActivityLogs.tsx                 # Audit trail of system actions
        ├── AdminProfile.tsx                 # Administrator profile settings
        └── Notifications.tsx                # Admin notifications center
```

### Backend Structure (`server/src/`)
```text
server/src/
├── server.ts                                # Loads .env, connects MongoDB, starts Express HTTP server
├── app.ts                                   # Express app, CORS, JSON/urlencoded parsing, route mounting, 404 handler
├── config/
│   ├── database.ts                          # Mongoose connection via MONGODB_URI
│   └── cloudinary.ts                        # Cloudinary SDK configuration
├── middleware/
│   ├── authMiddleware.ts                    # `protect` (JWT verify), `adminOnly`, `studentOnly`
│   ├── adminMiddleware.ts                   # Additional admin guard helper
│   ├── uploadMiddleware.ts                  # Multer in-memory file upload handling
│   └── errorMiddleware.ts                   # Centralized Express error handling
├── models/
│   ├── User.ts                              # Student & Admin accounts, hashed password, profile fields
│   ├── LostItem.ts                          # Lost item schema (`approvalStatus`, `status`, `claimCount`, `isHidden`)
│   ├── FoundItem.ts                         # Found item schema (`approvalStatus`, `status`, `claimCount`, `isHidden`)
│   ├── Claim.ts                             # Ownership claims & found-matches with message/evidence threads
│   ├── Notification.ts                      # Per-user notifications with read state & entity references
│   ├── AbuseReport.ts                       # Flagged item/user abuse reports
│   ├── Message.ts                           # Direct contact/support messages & admin replies
│   ├── Category.ts                          # Campus item categories
│   ├── Location.ts                          # Campus locations
│   └── ActivityLog.ts                       # Admin & system audit log entries
├── controllers/
│   ├── authController.ts                    # Register & login handlers
│   ├── user.controller.ts                   # Active student profile CRUD & password change
│   ├── userController.ts                    # User controller helpers
│   ├── lostItemController.ts                # Public queries, student CRUD, admin approval/return/visibility/delete
│   ├── foundItemController.ts               # Public queries, student CRUD, admin approval/return/visibility/delete
│   ├── claimController.ts                   # Claim submission, auto-claimed status & claimCount sync, verification workflow
│   ├── notificationController.ts            # Fetch, unread count, mark read, delete notifications
│   ├── abuseReportController.ts             # Abuse report creation & admin resolution
│   ├── contactController.ts                 # Support message submission & admin replies
│   └── adminController.ts                   # Dashboard stats, user role management, categories, locations, logs
├── routes/
│   ├── authRoutes.ts                        # `/api/auth`
│   ├── userRoutes.ts                        # `/api/users`
│   ├── lostItemRoutes.ts                    # `/api/lost-items`
│   ├── foundItemRoutes.ts                   # `/api/found-items`
│   ├── claimRoutes.ts                       # `/api/claims`
│   ├── abuseReportRoutes.ts                 # `/api/abuse-reports`
│   ├── contactRoutes.ts                     # `/api/contact`
│   ├── notificationRoutes.ts                # `/api/notifications`
│   └── adminRoutes.ts                       # `/api/admin`
├── services/
│   ├── emailService.ts                      # Email delivery helpers
│   ├── lostItemService.ts                   # Lost item domain helpers
│   ├── matchingService.ts                   # Item matching helpers
│   └── notificationService.ts               # Notification creation helpers
└── utils/
    ├── logActivity.ts                       # Helper to record ActivityLog entries
    └── notificationService.ts               # Notification utility helpers
```

---

## Frontend Routes

Configured in `client/src/App.tsx`:

### Public & Authentication Routes
| Path | Guard | Component / Target | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `GuestOnlyRoute` (`allowStudent`) | `Home` | Landing page, quick search, recently approved items |
| `/lost-items` | `GuestOnlyRoute` (`allowStudent`) | `LostItems` | Public Lost Items directory & report modal |
| `/found-items` | `GuestOnlyRoute` (`allowStudent`) | `FoundItems` | Public Found Items registry & report modal |
| `/about` | `GuestOnlyRoute` (`allowStudent`) | `About` | About FindBack overview |
| `/contact` | `GuestOnlyRoute` (`allowStudent`) | `Contact` | Direct Admin Support contact form & message history |
| `/login` | `GuestOnlyRoute` | `Login` | User sign-in |
| `/registration` | `GuestOnlyRoute` | `Register` | New student registration |
| `/signup` | `GuestOnlyRoute` | `Register` | Alias for registration |
| `*` | `GuestOnlyRoute` (`allowStudent`) | `Home` | Fallback route |

### Student Routes (`StudentGuard`)
| Path | Component / Target | Purpose |
| :--- | :--- | :--- |
| `/profile`, `/student/profile` | `Profile` | Manage student profile & password |
| `/my-claims`, `/student/my-claims` | `MyClaims` | View submitted claims & send verification evidence |
| `/my-reports`, `/student/my-reports` | `MyReports` | Track submitted lost & found reports |
| `/claim`, `/claim-form` | `ClaimForm` | Submit an ownership claim or found-match report |
| `/notifications`, `/student/notifications` | Redirects to `/` | Handled via live navbar notification dropdown |

### Admin Routes (`AdminGuard`)
| Path | Component / Target | Purpose |
| :--- | :--- | :--- |
| `/admin` | `AdminDashboard` | Overview KPIs (Lost, Found, Total Items, Users, Claims) & charts |
| `/admin/users` | `ManageUsers` | View users, promote/demote roles, delete users |
| `/admin/lost-items` | `ManageLostItems` | Moderate, return, hide/show, or delete lost items |
| `/admin/found-items` | `ManageFoundItems` | Moderate, return, hide/show, or delete found items |
| `/admin/claims` | `ManageClaims` | Review claims, request verification, approve/reject/complete |
| `/admin/categories` | `ManageCategories` | Create, edit, and delete item categories |
| `/admin/locations` | `ManageLocations` | Create, edit, and delete campus locations |
| `/admin/abuse-reports` | `AbuseReports` | Review and resolve flagged posts |
| `/admin/messages` | `ContactMessages` | Read and reply to user support inquiries |
| `/admin/activity-logs` | `ActivityLogs` | View & manage administrative audit logs |
| `/admin/profile` | `AdminProfile` | Administrator profile settings |
| `/admin/notifications` | Redirects to `/admin` | Handled via AdminLayout notification dropdown |

---

## Backend API Routes

Base URL: `http://localhost:5000` (health check at `GET /`).

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT token |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user profile |

### User Profile (`/api/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/profile` | Authenticated | Fetch logged-in user's profile |
| `PATCH` | `/api/users/profile` | Authenticated | Update logged-in user's profile details / avatar |
| `PATCH` | `/api/users/change-password` | Authenticated | Change account password |
| `DELETE` | `/api/users/profile` | Authenticated | Delete own account |

### Lost Items (`/api/lost-items`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/lost-items` | Public | List approved, non-hidden lost items with live `claimCount` |
| `GET` | `/api/lost-items/:id` | Public | Get single approved, non-hidden lost item details |
| `GET` | `/api/lost-items/my-items` | Student | List lost item reports submitted by the logged-in student |
| `POST` | `/api/lost-items` | Student | Create a new lost item report (`multipart/form-data` optional `image`) |
| `PUT` | `/api/lost-items/:id` | Student | Update own lost item report |
| `DELETE` | `/api/lost-items/:id` | Student | Delete own lost item report |
| `GET` | `/api/lost-items/admin/reports` | Admin | List all lost item reports (pending, approved, rejected, hidden) |
| `PATCH` | `/api/lost-items/admin/:id/approve` | Admin | Approve a lost item report |
| `PATCH` | `/api/lost-items/admin/:id/reject` | Admin | Reject a lost item report with reason |
| `PATCH` | `/api/lost-items/admin/:id/confirm-return` | Admin | Mark lost item as returned |
| `PATCH` | `/api/lost-items/admin/:id/visibility` | Admin | Toggle `isHidden` to hide/show item on public pages |
| `DELETE` | `/api/lost-items/admin/:id` | Admin | Permanently delete any lost item report |

### Found Items (`/api/found-items`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/found-items` | Public | List approved, non-hidden found items (`available`, `claimed`, `returned`) with live `claimCount` |
| `GET` | `/api/found-items/:id` | Public | Get single approved, non-hidden found item details |
| `GET` | `/api/found-items/my-items` | Student | List found item reports submitted by the logged-in student |
| `POST` | `/api/found-items` | Student | Create a new found item report (`multipart/form-data` optional `image`) |
| `PUT` | `/api/found-items/:id` | Student | Update own found item report |
| `DELETE` | `/api/found-items/:id` | Student | Delete own found item report |
| `GET` | `/api/found-items/admin/reports` | Admin | List all found item reports (pending, approved, rejected, hidden) |
| `PATCH` | `/api/found-items/admin/:id/approve` | Admin | Approve a found item report |
| `PATCH` | `/api/found-items/admin/:id/reject` | Admin | Reject a found item report with reason |
| `PATCH` | `/api/found-items/admin/:id/confirm-return` | Admin | Mark found item as returned |
| `PATCH` | `/api/found-items/admin/:id/visibility` | Admin | Toggle `isHidden` to hide/show item on public pages |
| `DELETE` | `/api/found-items/admin/:id` | Admin | Permanently delete any found item report |

### Claims & Found Matches (`/api/claims`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/claims` | Student | Submit a claim (`mode=claim`) or found match (`mode=match`) with up to 5 `evidence` files; sets FoundItem to `claimed` and increments `claimCount` |
| `GET` | `/api/claims/my-claims` | Student | List claims submitted by the logged-in student |
| `GET` | `/api/claims/:id` | Authenticated | Get single claim details & message thread |
| `POST` | `/api/claims/:id/messages` | Authenticated | Reply to a claim with text and up to 5 `evidence` attachments |
| `GET` | `/api/claims/admin/all` | Admin | List all claims and match requests |
| `PATCH` | `/api/claims/admin/:id/request-verification` | Admin | Request additional proof of ownership from claimant |
| `PATCH` | `/api/claims/admin/:id/approve` | Admin | Approve claim / match |
| `PATCH` | `/api/claims/admin/:id/reject` | Admin | Reject claim / match (keeps total `claimCount`; reverts status if no active claims remain) |
| `PATCH` | `/api/claims/admin/:id/complete` | Admin | Complete handoff and mark item as returned |

### Abuse Reports (`/api/abuse-reports`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/abuse-reports` | Student | Submit an abuse/suspicious post report |
| `GET` | `/api/abuse-reports/my-reports` | Student | View abuse reports submitted by current student |
| `GET` | `/api/abuse-reports/admin` | Admin | List all abuse reports |
| `PATCH` | `/api/abuse-reports/admin/:id/status` | Admin | Update abuse report resolution status |
| `DELETE` | `/api/abuse-reports/admin/:id` | Admin | Delete an abuse report |

### Direct Contact Messages (`/api/contact`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/contact` | Public | Send a support message directly to campus administration |
| `GET` | `/api/contact/my-messages` | Student | Fetch logged-in student's contact messages and admin replies |
| `GET` | `/api/contact/admin` | Admin | List all incoming contact messages |
| `PATCH` | `/api/contact/admin/:id/reply` | Admin | Reply to a contact message |
| `PATCH` | `/api/contact/admin/:id/status` | Admin | Update message status |
| `DELETE` | `/api/contact/admin/:id` | Admin | Delete a contact message |

### Notifications (`/api/notifications`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Authenticated | Get logged-in user's notifications |
| `GET` | `/api/notifications/unread-count` | Authenticated | Get unread notification count |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all notifications as read |
| `PATCH` | `/api/notifications/:id/read` | Authenticated | Mark a specific notification as read |
| `DELETE` | `/api/notifications` | Authenticated | Clear all notifications |
| `DELETE` | `/api/notifications/:id` | Authenticated | Delete a specific notification |

### Admin Management (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin | Live statistics (users, total lost/found/items, claims, status distribution, recovery trends) |
| `GET` | `/api/admin/users` | Admin | List registered users |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Promote student to admin or demote admin to student |
| `DELETE` | `/api/admin/users/:id` | Admin | Delete a user account |
| `GET` | `/api/admin/categories` | Admin | List item categories |
| `POST` | `/api/admin/categories` | Admin | Create a category |
| `PATCH` | `/api/admin/categories/:id` | Admin | Update a category |
| `DELETE` | `/api/admin/categories/:id` | Admin | Delete a category |
| `GET` | `/api/admin/locations` | Admin | List campus locations |
| `POST` | `/api/admin/locations` | Admin | Create a campus location |
| `PATCH` | `/api/admin/locations/:id` | Admin | Update a campus location |
| `DELETE` | `/api/admin/locations/:id` | Admin | Delete a campus location |
| `GET` | `/api/admin/activity-logs` | Admin | List system activity audit logs |
| `DELETE` | `/api/admin/activity-logs/:id` | Admin | Delete an activity log entry |

---

## Setup & Running Locally

### 1. Environment Variables

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Optional `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 3. Run in Development
Start the backend API server and frontend Vite server in separate terminals from the project root:
```bash
npm run server
```
```bash
npm run client
```
- Frontend runs at `http://localhost:5173`
- Backend API runs at `http://localhost:5000`

### 4. Production Build & Type Checking
```bash
# Backend type-check & build
cd server && npx tsc --noEmit && npm run build

# Frontend type-check & production bundle
cd client && npm run build
```

