The SWIFT International Payment System is a secure, full-stack internal banking application designed to handle international fund transfers between customer accounts!
It allows customers to register and initiate payments through their bank’s online portal, while employees review, verify, and forward transactions to SWIFT for settlement.

All communication between the frontend and backend is encrypted, with enforced authentication, authorization, and traffic protection against common web vulnerabilities.

| Layer           | Description                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| **Frontend**    | React-based user and employee portals with modern UI, dark/light mode, and secure API integration     |
| **Backend API** | Node.js + Express REST API implementing authentication, validation, and transaction processing        |
| **Database**    | MongoDB Atlas (cloud) – storing user, employee, and transaction data with encrypted credentials       |
| **CI/CD**       | CircleCI pipeline integrated with SonarCloud for code quality and security scans                      |
| **Security**    | Hashing + salting for passwords, HTTPS, whitelisting via regex, JWT-based auth, XSS & SQLi protection |


HOW TO USE?!

👥 User Roles

🧑‍💼 Customers

Register using their full name, ID number, account number, and password
Log in securely and view their transactions
Submit international payment requests

🧾 Employees

Created and activated by the organization (no registration form)
Log in via employee credentials
Review and validate transactions
Forward verified payments to SWIFT


🪛 TECH STACK:

| Category            | Tools & Frameworks                                           |
| ------------------- | ------------------------------------------------------------ |
| **Frontend**        | React, Axios, React Router, TailwindCSS                      |
| **Backend**         | Node.js, Express.js, Mongoose, JWT, bcrypt                   |
| **Database**        | MongoDB Atlas                                                |
| **Testing & CI/CD** | Jest, CircleCI                                               |
| **Code Quality**    | SonarCloud (code smells, vulnerabilities, security hotspots) |


🔒 SECURITY & COMPLIANCE:

The system follows industry-grade security standards:
Password Hashing & Salting: Using bcrypt before storage
Regex Input Whitelisting: Prevents malicious input or code injection
HTTPS Enforcement: All traffic secured via SSL certificates
Session Protection: Mitigates session jacking and replay attacks
XSS & CSRF Prevention: Sanitized inputs and same-site cookies
DDoS Mitigation: Basic rate limiting and request throttling
JWT Expiration + Refresh Tokens: Short-lived access tokens with secure refresh flow

⚙️ SETUP:
1. Clone the Repository
git clone https://github.com/<your-username>/swift-payments.git
cd swift-payments

2. Backend Setup
cd swift-backend
npm install

CREATE A .env FILE:

PORT=4000
MONGO_URI=your_mongodb_uri
JWT_SECRET=super_secure_access_secret
REFRESH_TOKEN_SECRET=super_secure_refresh_secret
JWT_EXPIRES_IN=15m
REFRESH_EXPIRES_IN=7d
COOKIE_SECURE=false

Run the backend:

npm start

3. Frontend Setup
cd ../swift-app
npm install
npm start

Access app at:
👉 http://localhost:3000

⛓️ AUTHENTICATION FLOW:

Login: User/Employee submits credentials
Access Token: Generated (15-min expiry)
Refresh Token: Stored as httpOnly cookie
Auto Refresh: React Axios interceptor renews access token silently
Logout: Clears session cookie and revokes refresh token


🖍️ CI/CD PIPELINE:

A CircleCI pipeline automatically:
Installs dependencies
Runs tests (Jest)

Executes a SonarCloud Scan for:
Code smells
Security hotspots
Maintainability metrics
Fails the build if the quality gate fails

.circleci/config.yml Highlights
workflows:
  build-and-scan:
    jobs:
      - build-and-analyze


Environment variables required in CircleCI:

Key	Description
SONAR_TOKEN	= SonarCloud project token
SONAR_PROJECT_KEY =	Project identifier
SONAR_ORG =	SonarCloud organization key

📊 SONARCLOUD INTEGRATION:

Each commit triggers a scan showing:

✅ Code smells (readability, duplication)
⚠️ Security vulnerabilities (e.g., weak crypto)
🧯 Hotspots (potential risky code areas)

You can view results at:
🔗 https://sonarcloud.io/dashboard?id=<your-project-key>

📁 DIRECTORY STRUCTURE:
swift-payments/
│
├── swift-app/                # React frontend
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── App.js
│   └── package.json
│
├── swift-backend/            # Express backend
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── .circleci/config.yml      # CI/CD pipeline

🧪 TESTING:

To run tests locally:
cd swift-backend
npm test

To check frontend build:
cd swift-app
npm run build

🧰 Future Enhancements

🔐 OAuth2/SSO integration for internal employee login
📱 Mobile-friendly version of the customer portal
🧾 Real-time transaction tracking via WebSocket
🌍 Multi-currency rate fetching via external API

📜 License
This project is developed as an internal system prototype and is not open for public redistribution or commercial use without authorization.