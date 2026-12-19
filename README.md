  # TalentHub — AI-Powered Hiring Platform

**A full-stack recruitment platform built to streamline hiring workflows through secure architecture, AI-assisted candidate evaluation, and asynchronous background processing.**

TalentHub connects applicants and recruiters through dedicated role-based experiences. Applicants can discover opportunities, manage applications, and prepare for interviews, while recruiters can manage jobs, review candidates, access authorized resumes, and use AI-powered recruitment assistance.

Beyond its user-facing features, TalentHub demonstrates practical backend engineering through **Redis caching, BullMQ workers, transactional outbox processing, JWT-based authentication, and AI-powered applicant insights.**

<p align="center">
  <a href="https://talenthub-frontend-phi.vercel.app/">Live Application</a> •
  <a href="https://github.com/sunny-raj-sah">GitHub</a> •
  <a href="https://www.linkedin.com/in/sunny-raj-885588313/">LinkedIn</a>
</p>

---

## Live Demo

| Service | URL |
|---|---|
| Frontend Application | [TalentHub Live](https://talenthub-frontend-phi.vercel.app/) |
| Backend API | [TalentHub API](https://talenthub-backend-ochre.vercel.app/api) |
| API Health Check | [Check API Health](https://talenthub-backend-ochre.vercel.app/api/health) |

**Demo stack:** React 19, Node.js, Express 5, MongoDB Atlas, Redis, BullMQ, and Groq API.

> Note: The backend API and background worker have separate responsibilities. The API serves HTTP requests, while the worker process handles queued background jobs. Confirm worker availability independently when evaluating a deployment.

---

## Why TalentHub Stands Out

TalentHub is designed to demonstrate more than basic frontend-to-database integration.

| Engineering challenge | Implementation |
|---|---|
| Maintaining authenticated sessions | JWT access tokens with HttpOnly refresh-token cookies |
| Restricting access to sensitive resources | Backend role-based authorization and ownership checks |
| Improving job-list response times | Redis caching with TTL and cache invalidation |
| Handling asynchronous operations | BullMQ and dedicated background workers |
| Preventing lost event-driven notifications | Transactional Outbox pattern |
| Avoiding duplicate notification creation | Idempotent event processing |
| Generating candidate insights | AI-powered analysis using Groq |
| Protecting uploaded resumes | File validation, Cloudinary storage, and authorization-controlled access |

### Measured Redis Caching Improvement

Job-list responses are cached in Redis to reduce repeated database queries.

**Observed development measurements:**

| Scenario | Response time |
|---|---:|
| Cache miss | ~568–1,100 ms |
| Cache hit | ~116 ms |

**Approximately 80–89% lower observed response time** compared with the measured cache-miss responses.

Implementation details:

- Cache keys are generated using a SHA-256 hash of the job-list query.
- Cached job-list responses use a 60-second TTL.
- Cache invalidation runs after job creation, updates, archiving, restoration, and deletion.
- Cache hits return previously computed results without repeating the same database query.

These are observed development measurements, not guaranteed production benchmarks.

---

## Key Features

### Applicant Portal

- **Job Discovery:** Browse available job opportunities.
- **Job Search:** Search and filter jobs using relevant criteria.
- **Job Details:** Explore responsibilities, requirements, employment types, and work modes.
- **Job Applications:** Submit applications and track their progress.
- **Application Management:** View application details and withdraw eligible applications.
- **Bookmarks:** Save interesting opportunities for later.
- **Applicant Profile:** Maintain personal and professional information.
- **Resume Management:** Upload and manage resumes.
- **Application Tracking:** Monitor Pending, Shortlisted, Rejected, and Withdrawn statuses.
- **AI Interview Preparation:** Generate job-specific technical questions, HR guidance, and skill recommendations.

### Recruiter Portal

- **Recruiter Dashboard:** Review recruitment statistics and recent activity.
- **Job Management:** Create, update, archive, restore, and manage job postings.
- **Applicant Management:** Review applicants for recruiter-owned jobs.
- **Application Review:** Evaluate applications and update candidate statuses.
- **Candidate Insights:** Generate AI-assisted applicant insights using available profile and resume evidence.
- **Resume Access:** Access applicant resumes according to backend authorization rules.
- **Company Profile:** Manage company information, logo, website, and description.
- **Recruitment Analytics:** Monitor job and application statistics.
- **AI Hiring Assistant:** Ask job-specific questions and analyze available applicant information.

### Notifications

TalentHub includes an event-driven notification workflow.

- Notifications for new application activity.
- Notifications when recruiters update application statuses.
- Unread notification counts.
- Individual notification read states.
- Mark-all-as-read functionality.
- Background notification processing through BullMQ.

### AI-Powered Assistance

**AI Interview Preparation**

Helps applicants prepare for a selected job using job requirements and available profile information.

Capabilities include:

- Generating technical interview questions.
- Identifying important skills to prepare.
- Providing common HR questions and sample answers.
- Identifying gaps between applicant profiles and job requirements.
- Maintaining job-specific conversation context.

**AI Hiring Assistant**

Supports recruiters with job-specific and applicant-related questions.

Capabilities include:

- Answering questions about selected jobs.
- Analyzing available applicant profiles and resume information.
- Supporting candidate evaluation.
- Providing insights based on available application information.
- Maintaining job-specific conversation context.

**AI Applicant Insights**

The platform uses asynchronous processing to generate applicant insights.

- Recruiters can request or refresh applicant insights.
- Insight-generation requests are processed through BullMQ.
- Background workers call the Groq API.
- Generated insights are persisted for subsequent retrieval.
- Processing states include Pending, Processing, Completed, and Failed.
- The AI analysis is designed to use available evidence rather than inventing candidate qualifications.

AI analysis follows application access and data-scoping rules. Withdrawn applicants are excluded by default. Explicit withdrawn-applicant analysis is handled separately and does not grant manual resume access.

---

## Backend Engineering Highlights

### 1. Redis Caching

Redis is used to cache frequently requested job-list responses.

**Cache workflow:**

1. A client requests a job list.
2. The backend generates a deterministic cache key from the query parameters.
3. Redis is checked for a cached response.
4. On a cache hit, the cached result is returned.
5. On a cache miss, the database query runs and the result is cached.
6. Relevant job mutations invalidate the affected job-list cache entries.

**Key implementation details:**

- SHA-256-based query cache keys.
- 60-second TTL.
- Cache invalidation on job mutations.
- Reduced repeated database reads.
- Improved response times for repeated job-list requests.

### 2. BullMQ Background Processing

BullMQ and Redis handle asynchronous jobs outside the normal HTTP request lifecycle.

TalentHub uses separate background-processing workflows for:

- Notification delivery.
- AI applicant insight generation.

The worker process is started independently using:

```bash
npm run worker
```

This separation keeps background processing outside the request-response lifecycle and allows workers to process queued tasks independently.

### 3. Transactional Outbox Pattern

TalentHub uses the Transactional Outbox pattern for application-related notification events.

Instead of relying on an immediate notification operation during an application update, the business operation records an event in the database.

**Workflow:**

1. An application-related business operation occurs.
2. The corresponding outbox event is persisted.
3. An outbox dispatcher polls for pending events.
4. Events are dispatched to the appropriate BullMQ queue.
5. A background worker processes the notification job.
6. The notification is persisted for the intended recipient.
7. Event processing is marked as completed.

**Reliability considerations:**

- Pending and processing event states.
- Retry handling through BullMQ.
- Idempotent notification creation using unique event identifiers.
- Separation between application business operations and notification delivery.

This architecture helps prevent notification processing from being tightly coupled to the original HTTP request.

### 4. Secure Authentication and Authorization

TalentHub uses:

- JWT access tokens.
- HttpOnly refresh-token cookies.
- bcrypt password hashing.
- Role-based access control.
- Protected backend routes.
- Frontend authentication state managed through Redux Toolkit.
- Axios-based API communication with credential support.

The authentication design uses an access token held by the frontend authentication layer and a refresh token stored in an HttpOnly cookie.

Backend middleware enforces authentication, role permissions, and resource ownership.

---

### 5. Backend Testing and Reliability

TalentHub includes automated backend tests to validate important service behavior, caching logic, and database interactions.

**Testing areas:**

| Area | What is tested |
|---|---|
| Redis Cache Utilities | Cache operations, cache hits, cache misses, and fallback behavior |
| Cache Invalidation | Cache invalidation following relevant job mutations |
| Job Service | Job service behavior and business logic |
| MongoDB Integration | Database-dependent behavior using an isolated MongoDB test environment |
| Dependency Isolation | Mocked dependencies using `esmock` |

**Testing tools:**

- Node.js built-in test runner (`node:test`).
- `mongodb-memory-server` for isolated MongoDB integration testing.
- `esmock` for mocking modules and dependencies.
- Redis cache test coverage.

**Run backend tests:**

```bash
cd backend
npm test
```

The backend test script currently runs:

```bash
node --test tests/unit/cache.utils.test.js
```

These tests help validate backend behavior independently of the frontend and reduce regressions during development.



## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based UI |
| JavaScript | Application logic |
| Vite | Development and build tooling |
| Redux Toolkit | Centralized state management |
| React Redux | Connecting components to Redux |
| React Router | Client-side routing |
| Axios | HTTP communication |
| Bootstrap 5 | Responsive UI |
| Bootstrap Icons | Interface icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API architecture |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Redis | Caching and queue infrastructure |
| BullMQ | Background job processing |
| Cloudinary | Resume and media storage |
| Multer | File upload handling |
| Zod | Request validation |
| Morgan | HTTP request logging |
| express-rate-limit | API rate limiting |
| Groq API | AI-powered functionality |

### Development Tools

- Git and GitHub
- Postman
- npm
- VS Code

---

## System Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend - React 19"]
        UI["Applicant / Recruiter UI"]
        ROUTER["React Router"]
        REDUX["Redux Toolkit"]
        API["Axios API Client"]
        UI --> ROUTER
        UI --> REDUX
        REDUX --> API
    end

    subgraph Server["Backend - Express 5"]
        ROUTES["REST API Routes"]
        AUTH["Authentication / RBAC"]
        SERVICES["Controllers and Services"]
        OUTBOX["Transactional Outbox"]
        ROUTES --> AUTH
        AUTH --> SERVICES
        SERVICES --> OUTBOX
    end

    subgraph Storage["Data and Infrastructure"]
        DB[("MongoDB Atlas")]
        REDIS[("Redis")]
        CLOUD["Cloudinary"]
    end

    subgraph Workers["Background Processing"]
        DISPATCH["Outbox Dispatcher"]
        QUEUE["BullMQ Queues"]
        NOTIFY["Notification Worker"]
        AI["AI Insights Worker"]
    end

    GROQ["Groq API"]

    API --> ROUTES
    SERVICES --> DB
    SERVICES --> REDIS
    SERVICES --> CLOUD
    OUTBOX --> DB
    DISPATCH --> DB
    DISPATCH --> QUEUE
    QUEUE --> NOTIFY
    QUEUE --> AI
    NOTIFY --> DB
    AI --> GROQ
    AI --> DB
```

### Backend Architecture

The backend follows a modular architecture with separated responsibilities.

```text
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── services/
│   ├── routes/
│   ├── models/
│   ├── middlewares/
│   ├── validators/
│   ├── utils/
│   └── app.js
├── server.js
├── package.json
└── .env
```

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints |
| Controllers | Handle HTTP requests and responses |
| Services | Implement business logic |
| Models | Define database structures |
| Middlewares | Authentication, authorization, and request processing |
| Validators | Validate incoming payloads |
| Config | External service and application configuration |
| Utils | Shared helper functions |

### Frontend Architecture

The frontend follows a feature-oriented structure.

```text
frontend/
├── src/
│   ├── api/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── auth/
│   │   ├── jobs/
│   │   ├── applications/
│   │   ├── recruiter/
│   │   └── notifications/
│   ├── pages/
│   │   ├── applicant/
│   │   ├── recruiter/
│   │   └── ...
│   ├── layouts/
│   ├── routes/
│   ├── styles/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── public/
├── index.html
└── package.json
```

---

## Database Design

MongoDB and Mongoose are used for persistence and data modeling.

| Model | Responsibility |
|---|---|
| User | Authentication and account information |
| Applicant | Applicant-specific profile information |
| Recruiter | Recruiter-specific account information |
| Recruiter Profile | Company information |
| Job | Recruiter-created job postings |
| Application | Application submissions and lifecycle |
| Bookmark | Saved job opportunities |
| Notification | User notifications |
| Outbox Event | Persisted events awaiting background processing |
| AI Applicant Insights | Persisted applicant insight results |

### Application Lifecycle

| Status | Description |
|---|---|
| PENDING | Application submitted and awaiting review |
| SHORTLISTED | Applicant shortlisted by recruiter |
| REJECTED | Application rejected |
| WITHDRAWN | Applicant withdrew the application |

Application operations and sensitive resource access are enforced through backend authorization and validation.

---

## Resume Management and Security

Resume handling includes:

- Multer memory storage.
- PDF file validation.
- MIME type and file-signature validation.
- Maximum upload size of 5 MB.
- Cloudinary storage.
- Authorized upload, download, and removal operations.
- Backend-enforced access restrictions.

Recruiters cannot manually access resumes associated with withdrawn applications.

### Security Measures

| Mechanism | Purpose |
|---|---|
| JWT | Authenticated API access |
| HttpOnly cookies | Refresh-token protection |
| bcrypt | Password hashing |
| RBAC middleware | Role-based access |
| Ownership validation | Resource-level access control |
| Zod | Request validation |
| express-rate-limit | Request throttling |
| File-signature validation | Upload security |
| Cloudinary | External file storage |

---

## API Structure

Representative API route groups:

| Route | Responsibility |
|---|---|
| `/api/auth` | Registration, login, session initialization, logout |
| `/api/jobs` | Job discovery and job details |
| `/api/applications` | Applicant application operations |
| `/api/recruiter` | Recruiter workflows and job management |
| `/api/notifications` | Notification retrieval and read operations |
| `/api/ai` | AI-powered assistance and insights |

Protected routes require authentication and the appropriate role authorization.

Refer to the backend route definitions for the complete API contract.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB Atlas](https://www.mongodb.com/atlas)
- Redis-compatible service
- [Cloudinary](https://cloudinary.com/)
- [Groq API](https://console.groq.com/)

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd TalentHub-AI-Powered-Hiring-Platform
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure backend environment

Create a `.env` file in the backend directory.

Configure the variables required by the backend configuration, including:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_ACCESS_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret

CLIENT_URL=http://localhost:5173

REDIS_URL=your_redis_connection_url

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

GROQ_API_KEY=your_groq_api_key
```

> Important: These are illustrative variable names. Verify the exact names against the backend configuration files before running the application. Never commit real credentials or `.env` files.

### 4. Start the backend API

```bash
npm run dev
```

The local API is typically available at:

```text
http://localhost:5000
```

### 5. Start the background worker

Open a separate terminal in the backend directory:

```bash
npm run worker
```

The worker process handles queued background tasks. Keep it running while testing notification and AI insight workflows.

### 6. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 7. Configure frontend environment

Create a `.env` file inside `frontend/`:

```env
VITE_API_URL=http://localhost:5000/api
```

Use the exact variable expected by the frontend Axios configuration.

### 8. Start the frontend

```bash
npm run dev
```

Vite typically serves the frontend at:

```text
http://localhost:5173
```

---

## Development Scripts

Check the respective `package.json` files for the exact configured scripts.

### Backend

```bash
npm run dev
npm start
npm run worker
```

### Frontend

```bash
npm run dev
npm run build
npm run preview
```

---

## Roadmap

The following improvements are planned and are not presented as completed functionality.

### Recruiter–Applicant Messaging

A dedicated messaging system is planned to enable direct communication between recruiters and applicants, independent of application status changes.

Planned capabilities:

- Recruiters can initiate conversations from application details.
- Recruiters can send messages at any point in the application lifecycle.
- Applicants can receive notifications for new messages.
- Applicants can reply to recruiters.
- Both roles can access a centralized Messages section.
- Conversation history and unread-message indicators.
- Real-time communication using Socket.IO in a later iteration.

### Additional Improvements

- Advanced candidate matching and recommendations.
- Expanded recruitment analytics.
- Automated interview scheduling.
- Enhanced AI-assisted evaluation workflows.
- Further performance monitoring and observability.

---

## Engineering Concepts Demonstrated

TalentHub brings together practical full-stack and backend engineering concepts:

- Full-stack application development with React and Node.js.
- Modular REST API architecture.
- MongoDB data modeling and Mongoose.
- JWT authentication and refresh-token session management.
- Role-based access control and resource ownership validation.
- Redux Toolkit and asynchronous thunks.
- Redis caching and cache invalidation.
- BullMQ background job processing.
- Transactional Outbox pattern.
- Idempotent event-driven notification processing.
- AI integration using Groq.
- Asynchronous AI applicant insight generation.
- Secure file uploads and Cloudinary integration.
- API validation, rate limiting, and error handling.
- Responsive user interface development.

---

## Author

**Sunny Raj**

Full Stack Software Engineer | Backend & AI Engineering

- GitHub: [sunny-raj-sah](https://github.com/sunny-raj-sah)
- LinkedIn: [Sunny Raj](https://www.linkedin.com/in/sunny-raj-885588313/)

---

## License

This project is developed as a full-stack application project. A specific open-source license has not been declared.

---

<p align="center">
  **TalentHub — Building a Smarter Hiring Experience Through Full-Stack Engineering, AI, and Reliable Backend Architecture.**
</p>