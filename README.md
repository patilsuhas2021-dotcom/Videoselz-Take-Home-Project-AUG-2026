# Videoselz — Shoppable Video Analytics Dashboard

A responsive, high-performance web dashboard built for e-commerce merchants to track, analyze, and optimize shoppable video engagement, click funnels, and add-to-cart conversion rates across storefronts.

---

## 1. Project Overview

Shoppable videos allow e-commerce merchants to showcase products interactively within storefront video players. This application provides real-time visibility into video performance metrics:
* **Impression Views**: How many customers watched the video.
* **Interaction Clicks**: How many customers clicked interactive shoppable overlays.
* **Add-to-Cart Conversions**: How many customers initiated product additions directly from the video.
* **Conversion Rate**: Dynamically calculated on the frontend: $\text{Conversion Rate} = \frac{\text{Add to Cart}}{\text{Views}} \times 100\%$.
* **Traffic Simulation**: Instant testing of webhook ingestion traffic via `POST /api/events`.

---

## 2. Technology Stack

### Frontend
* **Framework**: React 18 (Vite build tool)
* **Language**: JavaScript (ESNext)
* **Styling**: Semantic HTML5 paired with Modern Modular CSS & CSS Variables (Zero Tailwind CSS as required by design constraints)
* **Testing**: Vitest & React Testing Library

### Backend
* **Runtime**: Node.js (`v20+` / `v24+`)
* **Framework**: Express.js
* **Database Driver**: Node.js Native SQLite (`node:sqlite` `DatabaseSync`)
* **Testing**: Node Test Runner (`node:test`) with Supertest HTTP assertions

### Database
* **Engine**: SQLite
* **Configuration**: `PRAGMA foreign_keys = ON;`, WAL mode enabled

---

## 3. System Architecture

```text
┌────────────────────────────────────────────────────────┐
│                   React Frontend                       │
│  (Dashboard, SummaryCards, AnalyticsTable, ModCSS)     │
└──────────────────────────┬─────────────────────────────┘
                           │ HTTP / JSON (Vite Proxy)
                           ▼
┌────────────────────────────────────────────────────────┐
│                   Express REST API                     │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Routes: /api/events, /api/analytics/videos       │  │
│  └───────────────────────┬──────────────────────────┘  │
│                          ▼                             │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Controllers: Input Validation, HTTP Statuses     │  │
│  └───────────────────────┬──────────────────────────┘  │
│                          ▼                             │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Services: SQL Aggregations & Event Ingestion     │  │
│  └───────────────────────┬──────────────────────────┘  │
│                          ▼                             │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Database Layer: node:sqlite DatabaseSync         │  │
│  └──────────────────────────────────────────────────┘  │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│                    SQLite Database                     │
│    [Products] ──1:N──> [Videos] ──1:N──> [Events]      │
└────────────────────────────────────────────────────────┘
```

---

## 4. Database Schema

### 1. `products`
* `id`: Integer Primary Key (Autoincrement)
* `name`: Text (Not Null)
* `price`: Real (Not Null, $\ge 0$)
* `created_at`: Text (ISO Datetime)

### 2. `videos`
* `id`: Integer Primary Key (Autoincrement)
* `product_id`: Integer (Foreign Key referencing `products.id` with `ON DELETE CASCADE`)
* `video_url`: Text (Not Null)
* `title`: Text (Not Null)
* `created_at`: Text (ISO Datetime)

### 3. `engagement_events`
* `id`: Integer Primary Key (Autoincrement)
* `video_id`: Integer (Foreign Key referencing `videos.id` with `ON DELETE CASCADE`)
* `event_type`: Text (Check constraint: `'view'`, `'click'`, `'add_to_cart'`)
* `timestamp`: Text (ISO Datetime)

### Performance Indexes
* `idx_videos_product_id` on `videos(product_id)`
* `idx_events_video_id` on `engagement_events(video_id)`
* `idx_events_event_type` on `engagement_events(event_type)`
* `idx_events_video_event` on `engagement_events(video_id, event_type)`

---

## 5. API Documentation

### 1. Ingest Engagement Event
* **Route**: `POST /api/events`
* **Description**: Simulates webhook / tracking pixel ingestion of video interaction events.
* **Request Body**:
  ```json
  {
    "videoId": 1,
    "eventType": "view"
  }
  ```
  *Allowed `eventType` values*: `'view'`, `'click'`, `'add_to_cart'`.
* **Success Response (`201 Created`)**:
  ```json
  {
    "message": "Engagement event recorded successfully",
    "data": {
      "id": 268,
      "videoId": 1,
      "eventType": "view",
      "timestamp": "2026-08-26 08:50:10"
    }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Missing field, invalid `videoId` format, or invalid `eventType`.
  * `404 Not Found`: Referenced `videoId` does not exist.
  * `500 Internal Server Error`: Unhandled server/database error.

---

### 2. Get Video Analytics
* **Route**: `GET /api/analytics/videos?page=1&limit=10`
* **Description**: Retrieves paginated video performance metrics aggregated via SQL `LEFT JOIN`.
* **Query Parameters**:
  * `page` (optional, default `1`): Positive integer $\ge 1$.
  * `limit` (optional, default `10`): Integer between `1` and `100`.
* **Success Response (`200 OK`)**:
  ```json
  {
    "data": [
      {
        "id": 1,
        "title": "Unboxing & Sound Test: Next-Gen ANC Headphones",
        "videoUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        "productId": 1,
        "productName": "Wireless Noise-Canceling Headphones",
        "productPrice": 249.99,
        "views": 42,
        "clicks": 18,
        "addToCart": 7
      },
      {
        "id": 8,
        "title": "Teaser: Upcoming Mechanical Keyboard Modding Guide",
        "videoUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
        "productId": 3,
        "productName": "Ergonomic Mechanical Keyboard",
        "productPrice": 129.5,
        "views": 0,
        "clicks": 0,
        "addToCart": 0
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 8,
      "totalPages": 1
    }
  }
  ```
*(Note: As required by the evaluation specifications, the backend does not compute Conversion Rate; the React frontend computes $\frac{\text{addToCart}}{\text{views}} \times 100$).*

---

## 6. Installation & Local Setup

### Prerequisites
* Node.js (`v20.0.0` or higher, including Node `v24`)
* npm (`10.0.0` or higher)

### Step 1: Clone Repository
```bash
git clone <YOUR_REPOSITORY_URL>
cd "Videoselz Assignment"
```

### Step 2: Backend Setup & Database Initialization
Open a new terminal (**Terminal 1**):
```bash
cd server
npm install
npm run db:setup     # Runs migrations and seeds realistic test data
npm start           # Starts the Express backend on http://localhost:5000
```

### Step 3: Frontend Setup & Start
Open a second terminal (**Terminal 2**):
```bash
cd client
npm install
npm run dev         # Starts the Vite development server on http://localhost:3000
```
Open your browser and navigate to `http://localhost:3000`.

---

## 7. Testing

### Run Backend Tests (Node Test Runner with Supertest)
```bash
cd server
npm test
```
*Executes 22 automated API and unit tests across database constraints, aggregations, zero-event baseline, validation, and error handlers.*

### Run Frontend Tests (Vitest + React Testing Library)
```bash
cd client
npm test
```
*Executes 11 component and integration tests verifying rendering, conversion rate mathematics, zero-view safety, pagination dispatch, and traffic simulation workflow.*

---

## 8. YouTube Pitch

[Watch my 30-second pitch](https://youtu.be/wQEr3mxfKLw)

---

## 9. Technical Walkthrough

[Watch the technical walkthrough](https://www.loom.com/share/7a92f06fb040481b93d609f385fba6ce)

---

## 10. Other Public Repositories

*(https://github.com/patilsuhas2021-dotcom)
*(https://github.com/patilsuhas2021-dotcom/Videoselz-Take-Home-Project-AUG-2026)
