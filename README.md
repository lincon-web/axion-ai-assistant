
<h1 align="center">AXION</h1>

<p align="center">
  <strong>Intelligence. Beyond Boundaries.</strong>
</p>

<p align="center">
  A personal AI assistant built to provide interactive AI-powered conversations through integrated language model services.
</p>

<p align="center">
  <a href="https://axion-ai-assistant.vercel.app/">Explore AXION</a>
</p>

---

## Overview

AXION is a personal AI assistant developed to explore the practical application of Generative AI in interactive software systems.

It combines a React-based frontend with a FastAPI backend, integrating Groq API to generate AI-powered responses.

The application brings together conversational interaction, user authentication, conversation management, and user-facing settings in a unified interface.

AXION is also a hands-on project for exploring AI API integration, backend development, frontend engineering, and the development of intelligent applications.

## Features

- **AI-Powered Conversations:** Interact with AI through integrated Groq services.
- **AI API Integration:** Connects the application to external AI model providers.
- **Streaming Responses:** Supports streamed AI responses through the backend chat endpoint.
- **User Authentication:** JWT-based authentication for user access and session handling.
- **User Management:** Includes an authenticated user endpoint for retrieving account information.
- **Conversation Management:** Organizes conversations using user-scoped conversation identifiers.
- **Conversation Controls:** Includes conversation sharing and deletion functionality.
- **Profile & Settings:** Provides user-facing profile and application settings.
- **Memory Controls:** Includes a dedicated interface for memory-related functionality.

## Technology Stack

**Frontend**
- React
- JavaScript
- Vite
- HTML5
- CSS3

**Backend**
- Python
- FastAPI
- REST API architecture
- JWT authentication

**AI Integration**
- Groq API
- Generative AI
- Streaming AI responses

**Development & Deployment**
- Git
- GitHub
- Vercel — frontend deployment
- Render — backend deployment

## Architecture

AXION uses a frontend-backend architecture.

### Frontend

The active frontend application is located in `frontend-react/` and uses React with Vite.

It handles the user interface, authentication interactions, conversation experience, and communication with the backend API.

### Backend

The backend is located in `Backend/` and is built with FastAPI.

It provides the application API, authentication functionality, user-related endpoints, and AI chat integration.

### AI Services

AXION integrates with Groq  to generate AI-powered responses.

The backend handles communication with the configured AI providers.

## Project Structure

The main application directories are:

```text
axion-ai-assistant/
│
├── Backend/
│   └── App/
│       └── main.py
│
├── frontend-react/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Running Locally

### Prerequisites

- Python
- Node.js
- npm
- Groq API credentials

### 1. Clone the repository

```bash
git clone https://github.com/lincon-web/axion-ai-assistant.git
```

Navigate into the repository:

```bash
cd axion-ai-assistant
```

### 2. Configure the backend

Install the Python dependencies specified by the backend's dependency file.

Configure the required AI provider credentials and authentication secrets using the backend's environment configuration.

Start the FastAPI server from the repository root:

```bash
uvicorn Backend.App.main:app --reload
```

### 3. Configure the frontend

Navigate to the React frontend:

```bash
cd frontend-react
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in `frontend-react/` and configure the backend API address:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the frontend development server:

```bash
npm run dev
```

### 4. Build for production

From the `frontend-react/` directory:

```bash
npm run build
```

The production build is generated in the `dist/` directory.

**Security note:** Keep API keys, JWT secrets, and other sensitive credentials in environment variables. Never commit `.env` files or private credentials to GitHub.

## Deployment

AXION uses separate frontend and backend deployments:

- **Frontend:** Vercel
- **Backend:** Render

The deployed frontend communicates with the backend through the configured API base URL.

## Live Application

Experience AXION:

https://axion-ai-assistant.vercel.app/

---

<p align="center">
  <strong>Intelligence. Beyond Boundaries.</strong>
</p>
