# Library Management System — RESTful API Documentation

A RESTful API for managing a library's books, members, and loans, built with **Node.js**, **Express**, and **MongoDB (Mongoose)**.

---

## 1. Overview

This API supports full CRUD (Create, Read, Update, Delete) operations across three resources:

| Resource | Description |
|---|---|
| **Books** | The library's catalog of books and copy availability |
| **Members** | People registered to borrow books |
| **Loans** | Records of books borrowed and returned by members |

**Base URL:** `http://localhost:5000/api`

---

## 2. Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (local install or MongoDB Atlas)

### Setup
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and port

# 3. Run the server
npm run dev     # with nodemon (auto-restart)
# or
npm start       # plain node
```

The server starts at `http://localhost:5000` (or your configured `PORT`).

---

## 3. Data Models

### Book
| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | String | Yes | |
| `author` | String | Yes | |
| `isbn` | String | Yes | Must be unique |
| `genre` | String | No | Defaults to "General" |
| `publishedYear` | Number | No | |
| `totalCopies` | Number | No | Defaults to 1 |
| `availableCopies` | Number | Auto-managed | Decreases/increases on loan/return |

### Member
| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | String | Yes | |
| `email` | String | Yes | Must be unique, validated format |
| `phone` | String | No | |
| `membershipDate` | Date | No | Defaults to now |
| `active` | Boolean | No | Defaults to true |

### Loan
| Field | Type | Required | Notes |
|---|---|---|---|
| `book` | ObjectId (ref: Book) | Yes | |
| `member` | ObjectId (ref: Member) | Yes | |
| `borrowDate` | Date | No | Defaults to now |
| `dueDate` | Date | No | Defaults to +14 days if not given |
| `returnDate` | Date | Auto-set | Set when the loan is returned |
| `status` | String | Auto-managed | `borrowed`, `returned`, or `overdue` |

---

## 4. Endpoints

All responses follow this shape:
```json
{ "success": true, "data": { ... } }
```
Errors follow:
```json
{ "success": false, "message": "Description of the error" }
```

### 4.1 Books — `/api/books`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/books` | Create a new book |
| GET | `/api/books` | List books (filters: `genre`, `author`, `search`, `page`, `limit`) |
| GET | `/api/books/:id` | Get a single book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |

**Create a book** — `POST /api/books`
```json
{
  "title": "The Hobbit",
  "author": "J.R.R. Tolkien",
  "isbn": "978-0-618-00221-4",
  "genre": "Fantasy",
  "publishedYear": 1937,
  "totalCopies": 3
}
```
Response `201 Created`:
```json
{
  "success": true,
  "data": {
    "_id": "665f1c2e9b1d8a0012a4b111",
    "title": "The Hobbit",
    "author": "J.R.R. Tolkien",
    "isbn": "978-0-618-00221-4",
    "genre": "Fantasy",
    "publishedYear": 1937,
    "totalCopies": 3,
    "availableCopies": 3,
    "createdAt": "2026-07-05T10:00:00.000Z"
  }
}
```

**List books with search** — `GET /api/books?search=hobbit&page=1&limit=10`

---

### 4.2 Members — `/api/members`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/members` | Register a new member |
| GET | `/api/members` | List members (filters: `search`, `page`, `limit`) |
| GET | `/api/members/:id` | Get a single member |
| PUT | `/api/members/:id` | Update a member |
| DELETE | `/api/members/:id` | Delete a member |

**Create a member** — `POST /api/members`
```json
{
  "name": "Aditi Sharma",
  "email": "aditi.sharma@example.com",
  "phone": "+91-9876543210"
}
```

---

### 4.3 Loans — `/api/loans`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/loans` | Borrow a book (creates a loan, decrements available copies) |
| GET | `/api/loans` | List loans (filters: `status`, `member`, `book`, `page`, `limit`) |
| GET | `/api/loans/:id` | Get a single loan |
| PUT | `/api/loans/:id` | Update a loan (e.g., adjust due date) |
| PUT | `/api/loans/:id/return` | Return a book (marks returned, restocks the copy) |
| DELETE | `/api/loans/:id` | Delete a loan record |

**Borrow a book** — `POST /api/loans`
```json
{
  "book": "665f1c2e9b1d8a0012a4b111",
  "member": "665f1c2e9b1d8a0012a4b222",
  "dueDate": "2026-07-19T00:00:00.000Z"
}
```
> `dueDate` is optional — if omitted, it defaults to 14 days from now.

Response `201 Created`:
```json
{
  "success": true,
  "data": {
    "_id": "665f1c2e9b1d8a0012a4b333",
    "book": { "_id": "...", "title": "The Hobbit", "author": "J.R.R. Tolkien", "isbn": "..." },
    "member": { "_id": "...", "name": "Aditi Sharma", "email": "..." },
    "borrowDate": "2026-07-05T10:05:00.000Z",
    "dueDate": "2026-07-19T00:00:00.000Z",
    "status": "borrowed"
  }
}
```

**Return a book** — `PUT /api/loans/:id/return`
- No request body needed.
- Sets `status` to `returned`, sets `returnDate` to now, and increments the book's `availableCopies`.

**Error case:** Borrowing a book with zero available copies returns:
```json
{ "success": false, "message": "No available copies of this book" }
```

---

## 5. Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Resource created |
| 400 | Bad request / validation error |
| 404 | Resource not found |
| 500 | Server error |

---

## 6. Example cURL Requests

```bash
# Create a book
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"1984","author":"George Orwell","isbn":"978-0451524935","totalCopies":2}'

# Get all books
curl http://localhost:5000/api/books

# Borrow a book
curl -X PUT http://localhost:5000/api/loans/<loanId>/return

# Delete a member
curl -X DELETE http://localhost:5000/api/members/<memberId>
```

---

## 7. Project Structure

```
library-api/
├── config/
│   └── db.js               # MongoDB connection
├── models/
│   ├── Book.js
│   ├── Member.js
│   └── Loan.js
├── controllers/
│   ├── bookController.js
│   ├── memberController.js
│   └── loanController.js
├── routes/
│   ├── bookRoutes.js
│   ├── memberRoutes.js
│   └── loanRoutes.js
├── server.js
├── package.json
└── .env.example
```

## 8. Design Notes (for presenting/explaining the task)

- **Separation of concerns:** models (data shape) → controllers (business logic) → routes (URL mapping) → server.js (wiring).
- **Referential integrity:** Loans reference Books and Members by ObjectId and are populated on read so the client gets full details without extra requests.
- **Business rule enforcement:** Available copies are automatically decremented on borrow and incremented on return, and borrowing is blocked when no copies are available.
- **Pagination & filtering:** All list endpoints support `page`/`limit`, plus resource-specific filters, to keep the API usable at scale.
