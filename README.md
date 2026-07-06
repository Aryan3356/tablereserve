# TableReserve — Restaurant Reservation & Waitlist Management System
> University Project | Next.js (Frontend) + Express.js (Backend)

---

## Project Structure

```
tablereserve/
├── backend/                     ← Express.js API
│   ├── server.js                ← Entry point
│   ├── package.json
│   ├── data/
│   │   └── store.js             ← In-memory data store (tables, reservations, waitlist)
│   ├── controllers/
│   │   ├── tableController.js
│   │   ├── reservationController.js
│   │   └── waitlistController.js
│   └── routes/
│       ├── tables.js
│       ├── reservations.js
│       └── waitlist.js
│
└── frontend/                    ← Next.js App
    ├── next.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    ├── styles/
    │   └── globals.css
    ├── lib/
    │   └── api.js               ← All fetch calls to backend
    └── app/
        ├── layout.js            ← Root layout with navigation
        ├── page.js              ← Home page
        ├── dashboard/
        │   └── page.js          ← Live dashboard with floor map
        ├── tables/
        │   └── page.js          ← Table status management
        ├── reservations/
        │   ├── page.js          ← Reservations list
        │   └── new/
        │       └── page.js      ← 3-step booking form
        └── waitlist/
            └── page.js          ← Waitlist management
```

---

## Setup & Run

### 1. Backend
```bash
cd backend
npm install
npm run dev       # runs on http://localhost:5000
```

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev       # runs on http://localhost:3000
```

---

## API Endpoints

### Tables
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tables | Get all tables |
| GET | /api/tables/available?date=&time=&guests= | Get available tables |
| PATCH | /api/tables/:id/status | Update table status |

### Reservations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reservations | Get all reservations (filter by date/status) |
| GET | /api/reservations/:id | Get single reservation |
| POST | /api/reservations | Create reservation |
| PATCH | /api/reservations/:id/status | Update status (confirmed/seated/completed/cancelled/no-show) |
| DELETE | /api/reservations/:id | Delete reservation |

### Waitlist
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/waitlist | Get active waitlist |
| POST | /api/waitlist | Add to waitlist |
| PATCH | /api/waitlist/:id/status | Update status (waiting/notified/seated/left) |
| DELETE | /api/waitlist/:id | Remove from waitlist |

---

## Features Implemented
- ✅ **Outcome 1:** Table reservation management (create, seat, complete, cancel)
- ✅ **Outcome 2:** Customer waitlist with position tracking and estimated wait times
- ✅ **Outcome 3:** Real-time table occupancy monitoring via dashboard floor map
- ✅ 3-step reservation booking flow with conflict detection
- ✅ Status workflows: confirmed → seated → completed
- ✅ Responsive UI with Tailwind CSS
