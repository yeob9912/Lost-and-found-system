# FindBack – ASTU Campus Lost & Found System

\<p align="center">   \<img src="client/src/assets/campus-gate.jpg" alt="ASTU Campus" width="100%" /> \</p>

\<h3 align="center">Find What Matters. Return What Belongs.\</h3>

\<p align="center">   A centralized Lost & Found platform built for   \<strong>Adama Science and Technology University (ASTU)\</strong>. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white](https://img.shields.io/badge/React-18-61DAFB?logo=react\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Express.js-API-000000?logo=express](https://img.shields.io/badge/Express.js-API-000000?logo=express)" />   \<img src="[https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/License-MIT-blue.svg](https://img.shields.io/badge/License-MIT-blue.svg)" /> \</p>

---

## About FindBack

FindBack is a full-stack web application designed to simplify how the ASTU community reports, discovers, and recovers lost belongings.

It replaces scattered announcements and unorganized reporting with a centralized platform where students can report missing items, browse found belongings, and submit ownership claims.

## Key Features

- **Lost & Found Registry** – Browse searchable, categorized lost and found items.
- **Item Reporting** – Submit lost or found reports with images.
- **Admin Moderation** – Review, approve, reject, and manage item reports.
- **Ownership Verification** – Submit claims with descriptions and supporting evidence.
- **Multiple Claims** – Support multiple claim requests for the same found item.
- **Real-Time Notifications** – Receive updates about reports, claims, and verification.
- **Role-Based Access** – Separate permissions for students and administrators.
- **Admin Dashboard** – Monitor system activity, statistics, and recovery trends.
- **Direct Support** – Communicate with administrators.
- **Activity Logs** – Track important administrative actions.
- **Dark & Light Mode** – Switch between themes with smooth transitions.

## Technology Stack

| Frontend     | Backend            | Database & Services |
| ------------ | ------------------ | ------------------- |
| React        | Node.js            | MongoDB             |
| TypeScript   | Express.js         | Mongoose            |
| Vite         | JWT Authentication | Cloudinary          |
| Tailwind CSS | REST API           | Multer              |
| Lucide React | bcryptjs           |                     |

## System Architecture

```text
                 FindBack System
                       |
          +------------+------------+
          |                         |
       Frontend                  Backend
          |                         |
    React + Vite              Node.js + Express
          |                         |
          +------ REST API ----------+
                                    |
                              MongoDB Atlas
                                    |
                                Cloudinary
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Cloudinary account

### 1. Clone the Repository

```bash
git clone https://github.com/yeob9912/Lost-and-found-system.git
cd Lost-and-found-system
```

### 2. Configure Environment Variables

Create `server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Optionally, create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 4. Run the Application

Start the backend:

```bash
npm run server
```

Start the frontend in another terminal:

```bash
npm run client
```

### 5. Access the Application

| Service     | URL                                            |
| ----------- | ---------------------------------------------- |
| Frontend    | [http://localhost:5173](http://localhost:5173) |
| Backend API | [http://localhost:5000](http://localhost:5000) |

## Project Structure

```text
Lost-and-found-system/
├── client/              # React frontend
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── context/     # Theme management
│       ├── pages/       # Public, student & admin pages
│       └── services/    # API services
│
├── server/              # Express backend
│   └── src/
│       ├── config/      # Database & Cloudinary
│       ├── controllers/ # Request handlers
│       ├── middleware/  # Authentication & security
│       ├── models/      # MongoDB schemas
│       ├── routes/      # API endpoints
│       └── services/    # Business logic
│
├── docs/                # Project documentation
└── README.md
```

## User Roles

| Role          | Permissions                                                                |
| ------------- | -------------------------------------------------------------------------- |
| Guest         | Browse public lost and found items                                         |
| Student       | Report items, submit claims, track reports, and receive notifications      |
| Administrator | Manage users, moderate reports, verify claims, and monitor system activity |

## Documentation

Additional project documentation is available in the `docs/` directory:

- `API_DOCUMENTATION.md`
- `DATABASE_DESIGN.md`
- `SRS.md`
- `SYSTEM_WORKFLOW.md`

---

\<p align="center">
&#x20; \<strong>FindBack – Helping the ASTU Community Find What Matters.\</strong>
&#x20; \<br/>
&#x20; Built for Adama Science and Technology University.
\</p>
