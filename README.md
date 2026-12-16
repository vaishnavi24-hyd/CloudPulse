# CloudPulse – Intelligent Cloud Infrastructure Health & Incident Intelligence Platform

CloudPulse is a MERN-stack application designed to monitor simulated cloud infrastructure, identify potential infrastructure failures, generate intelligent alerts, manage incidents, visualize resource dependencies, and maintain an audit trail of infrastructure activities.

The platform provides a centralized command center for infrastructure teams to monitor resource health, investigate incidents, understand service dependencies, and track recovery activities through a unified dashboard.

> **Project type:** Full-Stack MERN Application  
> **Architecture:** Modular Monolithic Architecture  
> **Status:** Developed as a Software Developer Intern practical assignment

---

## 1. Problem Statement

Modern cloud infrastructure environments consist of multiple interconnected resources, including virtual machines, databases, application servers, and network services.

Monitoring these resources independently makes it difficult to identify infrastructure problems, understand their impact on dependent services, and manage incident resolution efficiently.

CloudPulse addresses this challenge by providing a centralized infrastructure monitoring and incident intelligence platform.

It enables users to:

- Monitor infrastructure resource health.
- Collect and visualize infrastructure performance metrics.
- Detect threshold-based anomalies.
- Generate and manage alerts.
- Create and track infrastructure incidents.
- Analyze resource dependencies and potential service impact.
- Maintain a centralized audit history.

---

## 2. Project Objectives

The primary objectives of CloudPulse are:

1. Develop a functional MERN-stack infrastructure monitoring application.
2. Implement modular REST APIs using Node.js and Express.js.
3. Store infrastructure resources, metrics, alerts, incidents, and audit events in MongoDB.
4. Implement threshold-based monitoring and alert generation.
5. Provide dependency-based impact analysis.
6. Build a responsive React dashboard for infrastructure management.
7. Implement centralized validation and error handling.
8. Demonstrate a complete infrastructure incident lifecycle.

---

## 3. Key Features and Application Modules

CloudPulse consists of seven major modules.

### 3.1 Command Center

Provides a centralized overview of infrastructure health.

Features:
- Total infrastructure resources.
- Healthy, warning, and critical resource counts.
- Active alerts and open incidents.
- Overall infrastructure health percentage.
- Average CPU and memory utilization.
- Recent alerts and audit activities.
- Cloud provider distribution.

### 3.2 Infrastructure Inventory

Manages infrastructure resources across different cloud providers.

Supported providers:
- AWS
- Microsoft Azure
- Oracle Cloud Infrastructure (OCI)

Supported resource types:
- Virtual Machines
- Databases
- Web Servers

Features:
- Register infrastructure resources.
- View resource details.
- Update resource configurations.
- Delete or deactivate resources.
- Configure CPU, memory, and disk thresholds.
- Track environment and resource health.

### 3.3 Live Monitoring

Collects and visualizes simulated infrastructure telemetry.

Monitored metrics:
- CPU utilization.
- Memory utilization.
- Disk utilization.
- Network input.
- Network output.
- Availability.

Features:
- Normal, warning, and critical simulation scenarios.
- Historical metric visualization.
- Resource health evaluation.
- Configurable threshold-based monitoring.
- Performance trend analysis.

### 3.4 Alert Intelligence

Identifies infrastructure conditions that exceed configured thresholds.

Features:
- Automatic alert generation.
- Warning and critical severity classification.
- Alert history and filtering.
- Alert acknowledgement.
- Conversion of alerts into incidents.
- Duplicate active alert prevention.

### 3.5 Dependency Mapping

Visualizes relationships between infrastructure resources.

Features:
- Interactive infrastructure dependency graph.
- Create and delete resource dependencies.
- Identify upstream and downstream relationships.
- Analyze potential service impact.
- Detect circular dependency relationships.
- Visualize dependent infrastructure resources.

### 3.6 Incident Management

Provides a centralized interface for investigating and managing infrastructure incidents.

Features:
- Create incidents from infrastructure alerts.
- Assign incident severity and priority.
- Track incident status.
- Assign incidents to engineers.
- Add investigation notes.
- Record recovery actions.
- Resolve incidents and synchronize associated alert status.

Supported incident priorities:
- P1
- P2
- P3
- P4

Supported incident statuses:
- Open
- Investigating
- In Progress
- Resolved
- Closed

### 3.7 Audit & Activity

Maintains a historical record of important infrastructure operations.

Tracked activities include:
- Resource creation and updates.
- Alert generation and acknowledgement.
- Incident creation and updates.
- Incident resolution.
- Recovery actions.
- Dependency creation and deletion.

Features:
- Centralized activity timeline.
- Event filtering.
- Severity-based filtering.
- Entity-based activity tracking.
- Activity metadata and timestamps.

---

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Dependency Visualization | React Flow |
| API Communication | Axios |
| Routing | React Router |
| Backend | Node.js |
| API Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Version Control | Git and GitHub |
| Development Environment | Visual Studio Code |
| AI Development Assistant | Code0 (Frigga) |

---

## 5. System Architecture

CloudPulse follows a modular monolithic architecture.

The frontend communicates with the Express backend through REST APIs. The backend organizes business logic into independent modules, while MongoDB stores application data.

### Architecture Overview

```text
                 CLOUDPULSE APPLICATION
                         |
             +-----------+-----------+
             |                       |
       React Frontend          Express Backend
             |                       |
       React Components         REST API Routes
             |                       |
       Axios API Client        Controllers
                                     |
                                Services
                                     |
                                Mongoose
                                     |
                                MongoDB
```

### Backend Module Architecture

```text
Request
   |
   v
Express Routes
   |
   v
Controllers
   |
   v
Business Services
   |
   v
Mongoose Models
   |
   v
MongoDB Atlas
```

### Backend Modules

Each backend module has a separate responsibility:

- Resources: Infrastructure resource management.
- Monitoring: Metric collection and health evaluation.
- Alerts: Threshold evaluation and alert management.
- Incidents: Incident lifecycle management.
- Dependencies: Dependency relationships and impact analysis.
- Audit: Infrastructure activity tracking.

The application also uses centralized error-handling middleware to process API errors consistently.

---

## 6. Project Folder Structure

```text
CloudPulse/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   │   ├── Infrastructure.jsx
│   │   │   ├── LiveMonitoring.jsx
│   │   │   ├── AlertIntelligence.jsx
│   │   │   ├── DependencyMap.jsx
│   │   │   ├── IncidentManagement.jsx
│   │   │   └── AuditActivity.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── core/
│   │   │   └── db.js
│   │   │
│   │   ├── middleware/
│   │   │   └── error.middleware.js
│   │   │
│   │   ├── modules/
│   │   │   ├── resources/
│   │   │   ├── monitoring/
│   │   │   ├── alerts/
│   │   │   ├── incidents/
│   │   │   ├── dependencies/
│   │   │   └── audit/
│   │   │
│   │   ├── app.js
│   │   └── server.js
│   │
│   └── package.json
│
├── screenshots/
│   ├── 01-command-center.png
│   ├── 02-infrastructure.png
│   ├── 03-live-monitoring.png
│   ├── 04-alert-intelligence.png
│   ├── 05-dependency-map.png
│   ├── 06-incident-management.png
│   └── 07-audit-activity.png
│
├── .gitignore
└── README.md
```

---

## 7. Installation and Setup

### Prerequisites

Install the following:

- Node.js (v20 or later recommended).
- npm.
- MongoDB Atlas account or a MongoDB instance.
- Git.
- Visual Studio Code.

### Step 1: Clone the repository

```bash
git clone https://github.com/vaishnavi24-hyd/CloudPulse.git

cd CloudPulse
```

### Step 2: Configure the backend

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `server` directory.

Configure the environment variables:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key

CLIENT_URL=http://localhost:5173

NODE_ENV=development
```

Replace the MongoDB connection string and secret with your own values.

**Important:** Never commit `.env` files or database credentials to GitHub.

### Step 3: Start the backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### Step 4: Configure the frontend

Open another terminal and navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

### Step 5: Start the frontend

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Open the application in your browser.

---

## 8. Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGODB_URI | MongoDB database connection string |
| JWT_SECRET | Secret configured for JWT operations |
| CLIENT_URL | Frontend origin permitted by CORS |
| NODE_ENV | Application environment |

Create a `.env.example` file containing placeholder values for these variables.

Never upload actual credentials to the public repository.

---

## 9. API Documentation

Base URL:

```text
http://localhost:5000/api
```

### 9.1 Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend availability |

### 9.2 Resource APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/resources` | Create a resource |
| GET | `/resources` | Retrieve all resources |
| GET | `/resources/:id` | Retrieve a resource |
| PUT | `/resources/:id` | Update a resource |
| DELETE | `/resources/:id` | Delete or deactivate a resource |

### 9.3 Monitoring APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/monitoring/collect` | Collect simulated metrics |
| GET | `/monitoring/latest` | Retrieve latest metrics |
| GET | `/monitoring/history/:resourceId` | Retrieve metric history |

Supported collection scenarios:

```text
POST /monitoring/collect
POST /monitoring/collect?scenario=normal
POST /monitoring/collect?scenario=warning
POST /monitoring/collect?scenario=critical
```

### 9.4 Alert APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/alerts` | Retrieve alerts |
| GET | `/alerts/:id` | Retrieve an alert |
| PATCH | `/alerts/:id/acknowledge` | Acknowledge an alert |

### 9.5 Incident APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/incidents` | Create an incident |
| GET | `/incidents` | Retrieve incidents |
| GET | `/incidents/:id` | Retrieve an incident |
| PATCH | `/incidents/:id` | Update incident details |
| POST | `/incidents/:id/notes` | Add investigation notes |
| PATCH | `/incidents/:id/resolve` | Resolve an incident |

### 9.6 Dependency APIs

The dependency module supports:

- Creating resource dependencies.
- Retrieving dependency relationships.
- Retrieving dependencies for a resource.
- Deleting dependencies.
- Performing dependency impact analysis.

### 9.7 Audit APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/audit` | Retrieve audit activities |
| GET | `/audit/summary` | Retrieve audit summary |

---

## 10. Demonstration Workflow

The following scenario demonstrates the primary CloudPulse workflow.

### Scenario: Production Database Performance Incident

**Step 1 – Infrastructure Registration**

Register a production database resource:

```text
Resource Name: PROD-DB-01
Provider: Azure
Resource Type: Database
Environment: Production
Region: Central India
```

Configure monitoring thresholds for CPU, memory, and disk utilization.

**Step 2 – Metric Collection**

Generate simulated infrastructure telemetry through the Live Monitoring module.

**Step 3 – Anomaly Detection**

Select the critical simulation scenario.

CloudPulse generates abnormal metric values and evaluates them against the configured thresholds.

**Step 4 – Alert Generation**

When configured thresholds are exceeded, the monitoring process generates alerts with appropriate severity classifications.

**Step 5 – Incident Creation**

Convert the relevant alert into an infrastructure incident.

Assign the incident a priority and severity.

**Step 6 – Dependency Impact Analysis**

Use the Dependency Mapping module to identify downstream resources that may be affected by the infrastructure issue.

**Step 7 – Recovery Simulation**

Record a simulated recovery action for the incident.

**Step 8 – Incident Resolution**

Resolve the incident and synchronize the associated alert status.

**Step 9 – Audit Verification**

Review the Audit & Activity module to inspect the sequence of infrastructure events.

This demonstrates the complete simulated infrastructure incident lifecycle.

---

## 11. Application Screenshots

### 1. Command Center
![Command Center](screenshots/01-command-center.png)

### 2. Infrastructure Inventory
![Infrastructure Inventory](screenshots/02-infrastructure.png)

### 3. Live Monitoring
![Live Monitoring](screenshots/03-live-monitoring.png)

### 4. Alert Intelligence
![Alert Intelligence](screenshots/04-alert-intelligence.png)

### 5. Dependency Mapping
![Dependency Mapping](screenshots/05-dependency-map.png)

### 6. Incident Management
![Incident Management](screenshots/06-incident-management.png)

### 7. Audit and Activity
![Audit and Activity](screenshots/07-audit-activity.png)
## 12. Error Handling and Validation

CloudPulse implements centralized backend error handling.

The application handles:

- Invalid JSON request bodies.
- Invalid MongoDB identifiers.
- Mongoose validation errors.
- Duplicate record conflicts.
- Invalid API routes.
- Missing resources.
- Business logic validation errors.

Errors are returned using a consistent JSON response structure.

Example:

```json
{
  "success": false,
  "message": "Resource not found"
}
```

---

## 13. Limitations

CloudPulse is a demonstration and simulation-based infrastructure monitoring platform.

The following limitations apply:

1. Infrastructure metrics are generated through simulation rather than collected from real cloud infrastructure.
2. Monitoring and anomaly detection use configured thresholds.
3. AWS, Azure, and OCI are represented as resource providers; live cloud integrations are not implemented.
4. Incident recovery actions are recorded as simulated operations and do not execute actual infrastructure remediation.
5. Dependency impact analysis is based on configured resource relationships.
6. The application does not currently use a trained machine-learning model for predictive failure detection.
7. Authentication and authorization should be extended before production use.

---

## 14. Future Enhancements

Potential future improvements include:

- Integration with AWS CloudWatch, Azure Monitor, and OCI Monitoring.
- Machine-learning-based anomaly detection.
- Predictive infrastructure failure analysis.
- Real-time telemetry using WebSockets.
- Automated incident notifications.
- Role-based access control.
- Integration with incident management tools.
- Automated infrastructure remediation.
- Advanced infrastructure topology visualization.
- Historical performance forecasting.

---

## 15. AI-Assisted Development – Code0 (Frigga)

Code0, developed by Frigga Labs, was used as an AI development assistant during the project.

AI assistance was used to support development understanding and problem-solving. Generated suggestions were reviewed and independently verified before being incorporated into the application.

### Code0 Development Activities

Activity 1: Understanding MERN architecture

Task given to Code0:

"Explain the MERN stack architecture and how MongoDB, Express.js, React.js, and Node.js interact in a full-stack application. Explain the flow of data between frontend, backend, and database."
- How Code0 helped: Explained the responsibilities of each technology and the overall application architecture.
- Independent verification: Reviewed CloudPulse's frontend, Express routes, controllers, services, Mongoose models, and database connection.
- Outcome: Improved understanding of the end-to-end MERN architecture.

Activity 2 : Backend Architecture and REST API Design

Objective: Understand the backend architecture and the separation of responsibilities across different layers.

How Code0 Helped:

Explained the roles of routes, controllers, services, and Mongoose models.
Described the request-response lifecycle in Express.js.
Used the Resources and Monitoring modules to explain backend execution.
Clarified how API endpoints communicate with service and database layers.
Independent Verification:
Examined the resource routes, controllers, services, and models.
Traced API requests through the backend implementation.
Tested resource creation and retrieval using API requests.
Verified the monitoring API responses.

Outcome: Improved understanding of modular backend architecture, REST API design, and separation of concerns.

Activity 3: React Component Analysis and Frontend Integration

Objective: Understand React component behavior and frontend-backend integration.

How Code0 Helped:

Explained React hooks such as useState and useEffect.
Clarified how Axios is used to communicate with backend APIs.
Explained how API responses are reflected in the user interface.
Helped identify potential issues involving component state and error handling.
Independent Verification:
Reviewed DependencyMap.jsx and LiveMonitoring.jsx.
Examined state management and API integration.
Verified that monitoring data was displayed correctly.
Tested dependency visualization and frontend interactions.

Outcome: Improved understanding of React component structure, state management, API integration, and frontend debugging.

Activity 4: MongoDB Database Design and Validation Review

Objective: Understand the database structure and data validation mechanisms used in CloudPulse.

How Code0 Helped:

Explained Mongoose schema definitions and field validations.
Clarified how MongoDB ObjectId references connect related collections.
Explained the purpose of database indexes.
Described how validation errors are handled in the backend.
Independent Verification:
Reviewed the Resource, Alert, Incident, Metric, Dependency, and Audit models.
Examined schema definitions, required fields, and enum validations.
Verified ObjectId references between related collections.
Reviewed centralized error-handling middleware.

Outcome: Improved understanding of MongoDB data modeling, schema validation, collection relationships, and database design.

My Approach: Code0 was used as an AI-assisted learning and development tool rather than as a replacement for independent implementation and testing. I reviewed its explanations against the project source code, tested application functionality, and made implementation decisions based on my understanding of the system.
---

## 16. Learning Outcomes

Through the development of CloudPulse, the following concepts were explored and implemented:

- Full-stack MERN application development.
- Modular backend architecture.
- REST API design and implementation.
- MongoDB schema design and relationships.
- Infrastructure metric collection and threshold evaluation.
- Alert and incident lifecycle management.
- Graph-based dependency visualization.
- Centralized audit logging.
- Frontend and backend integration.
- Error handling and input validation.
- Git and GitHub-based version control.
- AI-assisted software development and independent verification.

---

## 17. Repository

**GitHub Repository:**

https://github.com/vaishnavi24-hyd/CloudPulse

---

### Automated Testing

CloudPulse uses Vitest and Supertest for backend API testing.

**Test coverage currently implemented:**
- API health-check endpoint (`GET /api/health`).
- Verifies HTTP 200 response.
- Verifies the response contains `success: true`.

**Test execution:**

Run from the `server` directory:

```bash
npm test
```

**Latest result:** 1 test passed, 0 failed.

## 18. Conclusion

CloudPulse demonstrates how a modular MERN-stack application can bring infrastructure inventory, monitoring, alert management, incident tracking, dependency analysis, and audit activities into a centralized platform.

The project provides a practical demonstration of full-stack development, REST API integration, database management, modular software architecture, and AI-assisted development.

It also establishes a foundation for future enhancements involving real cloud monitoring integrations, predictive analytics, and automated infrastructure operations.

---

**Developed as part of the Frigga Cloud Labs Software Developer Intern Practical Assignment.**