# Express Media Service (Prisma + Postgres + Docker)


A production‑ready media management and streaming API built with **Express**, **Prisma ORM**, **Postgres**, and **Docker**.


This project demonstrates:
- Authentication with **JWT** (signup/login)
- Secure signed streaming links (valid for 10 minutes)
- Database schemas designed with Prisma for Postgres
- Clean project structure and best practices (security middleware, Dockerized DB, etc.)


---


## 🚀 Features


- **Admin Authentication**
- `POST /auth/signup` – register admin users
- `POST /auth/login` – authenticate and receive a JWT


- **Media Management**
- `POST /media` – add media metadata (authenticated)


- **Secure Streaming**
- `GET /media/:id/stream-url` – generate a signed 10‑minute URL
- `GET /stream` – validate link, log the view, and redirect to the actual file URL


- **Database Models**
- `AdminUser`
- `MediaAsset`
- `MediaViewLog`


---


## 📂 Tech Stack
- **Express.js** – web framework
- **Prisma** – type‑safe ORM for Postgres
- **Postgres** – relational database
- **Docker** – containerized database
- **CORS** – API security
- **JWT & bcrypt** – authentication and password hashing


---
