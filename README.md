# 🛒 Product-X — Full-Stack E-Commerce Platform with AI Assistant

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.0-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7.0-2D3748?logo=prisma&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?logo=tailwindcss&logoColor=white)

A production-ready, containerized full-stack e-commerce web application featuring a modern React frontend, high-performance Express REST API with Prisma ORM, an interactive **Google Gemini AI Shopping Assistant**, and a multi-container Docker Compose architecture.

---

## 🌟 Key Features

* **Multi-Container Docker Architecture**: Fully orchestrated with Docker Compose (Frontend, Backend API, MySQL 8.4 database, and persistent named volumes).
* **AI-Powered Shopping Assistant**: Integrated with the **Google Gemini 2.5 API** (`@google/genai`) to provide conversational product discovery and recommendations.
* **Modern React 19 Frontend**: Built with Vite, Tailwind CSS v4, Lucide Icons, and React Router v7. Includes built-in API proxying and responsive design.
* **Robust Express 5 Backend**: Built using a layered architecture (Controllers, Services, Repositories) for maintainability and scalability.
* **Prisma 7 ORM**: Type-safe database queries with custom driver adapters (`@prisma/adapter-mariadb`), schema migrations, and automated seeding.
* **Enterprise Security**:
  * Dual-token authentication with short-lived **JWT Access Tokens** (15m) and **Refresh Tokens** (7d).
  * Strict schema validation powered by **Zod**.
  * Brute-force protection using **express-rate-limit** on sensitive auth routes.
  * Role-Based Access Control (RBAC) separating `customer` and `admin` roles.

---

## 📐 System Architecture

```mermaid
graph TD
    Client["User Browser (Port 5173 / 5000)"]
    
    subgraph Docker ["Docker Compose Environment"]
        subgraph FrontendContainer ["ecommerce_frontend (Container)"]
            Vite["Vite Dev Server (Port 5173)"]
            Proxy["Reverse Proxy (/api/*)"]
        end
        
        subgraph BackendContainer ["ecommerce_backend (Container)"]
            Express["Express 5 Server (Port 5000)"]
            Middlewares["Auth Guard, Rate Limiter, Zod Validation"]
            Services["Business Logic & Repositories"]
            Prisma["Prisma ORM (v7 MariaDB Adapter)"]
        end
        
        subgraph DBContainer ["ecommerce_mysql (Container)"]
            MySQL[("MySQL 8.4 (Port 3306 -> Host 3307)")]
            Vol[("Persistent Volume: mysql_data")]
        end
    end
    
    Gemini["Google Gemini AI API"]

    Client -->|HTTP / UI| Vite
    Vite --> Proxy
    Proxy -->|Internal Network: http://backend:5000| Express
    Client -.->|Direct API Access| Express
    Express --> Middlewares --> Services --> Prisma
    Prisma -->|TCP Pool| MySQL
    MySQL --- Vol
    Services -->|GenAI Calls| Gemini
```

---

## 🛠️ Tech Stack

| Domain | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router DOM 7, Lucide React, ESLint |
| **Backend** | Node.js 22, Express 5, Prisma ORM 7, `@prisma/adapter-mariadb`, Zod, JWT |
| **AI Integration** | Google Gemini API (`@google/genai`) |
| **Database** | MySQL 8.4 Community Server |
| **DevOps** | Docker, Docker Compose |

---

## 🚀 Quick Start (Using Docker — Recommended)

### 1. Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
- [Git](https://git-scm.com/) installed.

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/product-x.git
cd product-x
```

### 3. Configure Environment Variables
Copy the example environment file:
```bash
cp server/.env.example server/.env
```
*(Optional: Add your `GEMINI_API_KEY` in `server/.env` to enable the AI Concierge).*

### 4. Build and Start Containers
```bash
docker compose up --build -d
```

### 5. Initialize the Database Schema & Seed Data
Run this once to create database tables and populate demo accounts & products:
```bash
# Push Prisma schema to MySQL
docker compose exec backend npx prisma db push

# Seed categories, demo users, and products
docker compose exec backend npm run prisma:seed
```

### 6. Access the Application
- **Frontend App**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)
- **MySQL Database (Host connection)**: `localhost:3307` (`user: root`, `password: root123`, `database: buy_prod`)

---

## 👥 Demo Accounts (Pre-Seeded)

The login page includes quick autofill buttons for testing:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Customer** | `john@gmail.com` | `deepika` | Browse, Cart, Checkout, Wishlist |
| **Admin** | `admin@ecommerce.com` | `deepak` | Product & Category Management, Dashboard |
| **Customer** | `abisekh@gmail.com` | `Abisekh` | Standard Customer Profile |

---

## 💻 Local Development (Without Docker)

If you prefer to run services directly on your host machine:

### 1. Prerequisites
- Node.js 22+ & npm
- A running MySQL instance (default: `localhost:3306`)

### 2. Backend Setup
```bash
cd server
npm install

# Setup database schema and initial data
npx prisma db push
npm run prisma:seed

# Start backend development server (Node watch mode)
npm run dev
```

### 3. Frontend Setup
In a new terminal at the project root:
```bash
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📡 API Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/login` | Authenticate user & issue tokens | ❌ |
| `POST` | `/api/auth/refresh` | Issue new access token using refresh token | ❌ |
| `GET` | `/api/auth/me` | Fetch authenticated profile details | ✅ |
| `GET` | `/api/categories` | Retrieve all product categories | ❌ |
| `GET` | `/api/categories/:id/products` | Retrieve active products in a category | ❌ |
| `GET` | `/api/cart` | Get current user's cart & items | ✅ |
| `POST` | `/api/cart/add` | Add product to cart | ✅ |
| `PUT` | `/api/cart/update` | Update item quantity in cart | ✅ |
| `DELETE`| `/api/cart/item/:id` | Remove item from cart | ✅ |
| `POST` | `/api/orders` | Checkout cart / place order | ✅ |
| `POST` | `/api/ai/chat` | Send prompt to Gemini AI shopping assistant | Optional |

---

## 📁 Project Structure

```text
product-x/
├── public/                  # Public assets
├── src/                     # React 19 Frontend
│   ├── assets/              # Static styling and images
│   ├── components/          # Reusable UI components
│   ├── context/             # Auth and Cart state contexts
│   ├── pages/               # Route pages (Home, Shop, Login, Cart)
│   └── services/            # API client and Gemini AI services
├── server/                  # Express 5 Backend
│   ├── prisma/              # Prisma schema, migrations, seed script
│   ├── src/
│   │   ├── config/          # Prisma & DB configurations
│   │   ├── controllers/     # Route request handlers
│   │   ├── middlewares/     # AuthGuard, RateLimiter, Validation
│   │   ├── repositories/    # Database queries abstraction
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & AI service
│   │   └── validators/      # Zod request validation schemas
│   ├── .env.example         # Template environment configuration
│   └── Dockerfile           # Backend Node 22 Alpine Dockerfile
├── Dockerfile.frontend      # Frontend Node 22 Alpine Dockerfile
├── docker-compose.yml       # Multi-container orchestration config
├── vite.config.js           # Vite build & reverse-proxy config
└── README.md                # Project documentation
```

---

## 📄 License

This project is licensed under the [ISC License](LICENSE).
