# Knowledge Exchange – Frontend

React 18 SPA for the Knowledge Exchange Q&A platform, consuming the Spring Boot REST API.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | UI framework |
| React Router v6 | Client-side routing |
| Axios | HTTP client |
| react-hot-toast | Toast notifications |
| date-fns | Date formatting |

---

## Prerequisites

- Node.js 18+
- npm 9+
- The Spring Boot backend running on `http://localhost:8080`

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm start
```

The app opens at **http://localhost:3000** and proxies API calls to `http://localhost:8080`.

### Production Build

```bash
npm run build
```

---

## Environment Variables

Create a `.env` file in the project root to override the API URL:

```env
REACT_APP_API_URL=http://localhost:8080/api
```

---

## Pages & Routes

| Route | Page | Auth |
|---|---|---|
| `/` | Home – list all questions | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/questions/:id` | Question detail + answers | Public |
| `/ask` | Post a new question | 🔒 Login required |
| `/profile/:username` | User profile & questions | Public |
| `/search?q=` | Search results | Public |
| `/tags/:tagName` | Questions by tag | Public |
| `/admin` | Admin dashboard | 🔒 Admin only |

---

## Project Structure

```
src/
├── components/      # Reusable UI pieces (Navbar, QuestionCard, AnswerCard …)
├── pages/           # Route-level page components
├── services/        # Axios wrappers for each backend resource
├── context/         # AuthContext – global auth state
├── utils/           # helpers.js, constants.js
├── styles/          # Global CSS (index.css, App.css)
├── App.js           # Root component with BrowserRouter + providers
├── index.js         # React entry point
└── routes.js        # Centralised route definitions
```

---

## Key Features

- **JWT authentication** – token stored in localStorage, attached to all requests via Axios interceptor. Automatic redirect to `/login` on 401.
- **Role-based access** – `PrivateRoute` (login required) and `AdminRoute` (ROLE_ADMIN) wrappers.
- **Voting** – upvote/downvote questions and answers with toggle support.
- **Accept answer** – question author can mark one answer as accepted.
- **Comments** – collapsible comment threads on both questions and answers.
- **Live tag preview** – while typing tags on the Ask page.
- **Pagination & sorting** – home page supports Newest / Oldest / Most Voted / Most Viewed.
- **Search** – global keyword search via the navbar.
- **Admin Dashboard** – view and delete users and questions.

---

## Backend Integration

All HTTP calls live in `src/services/`:

| File | Backend endpoints used |
|---|---|
| `api.js` | Axios instance with JWT interceptor |
| `authService.js` | `POST /api/auth/register`, `POST /api/auth/login` |
| `questionService.js` | `GET/POST/PUT/DELETE /api/questions`, `/api/votes/questions/:id` |
| `answerService.js` | `GET/POST/PUT/DELETE /api/answers`, `/api/answers/:id/accept`, `/api/votes/answers/:id` |
| `commentService.js` | `GET/POST/PUT/DELETE /api/comments` (question & answer variants) |
