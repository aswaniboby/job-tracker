# HireFlow — Role-Based Job & Application Tracker

A full-stack role-based job board and application tracking system built with **Node.js**, **Express**, **Prisma ORM**, **SQLite**, and **JWT Authentication**.

## Features
- **Authentication & RBAC**: Register and sign in with `bcryptjs` password hashing and JWT tokens (`APPLICANT` vs `RECRUITER` roles).
- **Recruiter Capabilities**: Publish job listings, view incoming candidate applications, update candidate stages (`APPLIED`, `INTERVIEWING`, `HIRED`, `REJECTED`), and delete own postings.
- **Applicant Capabilities**: Search open positions, submit applications with a cover note (with duplicate-application protection), and track application status.

## Tech Stack
- **Backend**: Node.js, Express 5, JSON Web Tokens, bcryptjs, CORS, dotenv
- **Database & ORM**: Prisma 7 (`@prisma/adapter-better-sqlite3`), SQLite
- **Frontend**: HTML5, CSS3, Vanilla JavaScript

## Local Setup
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
Open `http://localhost:5000` in your browser.