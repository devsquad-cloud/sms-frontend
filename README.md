# Student Login Frontend

This frontend is wired to the backend API. Configure the API base URL in `.env` (see `.env.example`).

## API integration

- **Base URL**: Set `VITE_API_URL` in `.env` (e.g. `VITE_API_URL=http://localhost:5000`). Restart the dev server after changing `.env`.
- **Auth**: Login and register call `/api/v1/auth/login` and `/api/v1/auth/register`. The token is stored in `localStorage` and sent as `Authorization: Bearer <token>` on all requests.
- **Data**: Students, marks, attendance, fees, and activities are loaded from the backend and kept in sync via the API.

## Running with the backend

1. Start the backend: from the `backend` folder run `npm run dev` (ensure PostgreSQL is running and `.env` is set).
2. Start the frontend: from this folder run `npm run dev`.
3. Create an admin user via Register (role Admin) or seed one in the database, then log in.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
