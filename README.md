# CampusTrack – Placement Management System

CampusTrack is a MERN Stack-based Placement Management System designed to help students organize and track their placement activities in one centralized platform.

It allows students to manage job applications, schedule interviews, monitor placement progress, and maintain their academic profiles.

## Features

### 1. Authentication and Security
- User registration and login using email and password.
- Google OAuth authentication.
- JWT-based authentication and protected routes.
- Secure password hashing using bcrypt.
- Forgot password and reset password through email.

### 2. Dashboard
- View total job applications.
- Monitor application status distribution.
- View recent applications.
- Track upcoming interviews.

### 3. Application Management
- Add new job applications.
- Update and delete application records.
- Search applications by company or job role.
- Filter applications by status.
- Maintain company, role, package, date, and application details.

### 4. Interview Management
- Schedule interviews linked to job applications.
- Maintain interview rounds, dates, and modes.
- Store meeting links, feedback, and notes.
- Update interview statuses.
- Search and filter interview records.

### 5. Profile Management
- Update personal and academic information.
- Upload profile pictures.
- Change account password.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs, Google OAuth |
| API Communication | Axios, REST APIs |
| Email Service | Nodemailer |
| File Upload | Multer |
| Development Tools | Visual Studio Code, Git, GitHub |

## Project Architecture

```text
CampusTrack/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── assets/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── index.js
│   │   └── server.js
│   ├── uploads/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Git
- Google OAuth Client ID (for Google login)

### 1. Clone the Repository

```bash
git clone https://github.com/GnanaDeepika9206/CampusTrack.git
cd CampusTrack
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

FRONTEND_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id

SMTP_HOST=your_smtp_host
SMTP_PORT=your_smtp_port
SMTP_SECURE=your_smtp_secure
SMTP_USER=your_email
SMTP_PASS=your_email_app_password
```

Replace the placeholder values with your own credentials. Never commit `.env` files or expose passwords and API secrets.

### 4. Start the Backend

```bash
npm run dev
```

If the project does not have a development script, use:

```bash
npm start
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the application at:

http://localhost:5173

## Database Models

CampusTrack uses MongoDB with three main Mongoose models:

- **User:** Stores user authentication and profile information.
- **Application:** Stores student job application details.
- **Interview:** Stores interview schedules and related information.

Application and interview records are associated with the respective student accounts.

## Code Quality and Analysis

The project was reviewed using the CodeZero VS Code Extension.

The activities included:

- Repository architecture analysis.
- Frontend and backend structure analysis.
- Authentication flow analysis.
- REST API and database model identification.
- AI-assisted code quality and security review.
- Identification of potential improvements in validation, security, and maintainability.

## Project Demonstration

**Demo Video:** https://drive.google.com/file/d/1C_dN22Vsn3Txh93N9T8x0LvBdbCp2rNK/view?usp=drive_link

## GitHub Repository

[CampusTrack – GitHub Repository](https://github.com/GnanaDeepika9206/CampusTrack)

## Author

**Gnana Deepika**

B.Tech – Computer Science and Engineering (AI & Data Science)

