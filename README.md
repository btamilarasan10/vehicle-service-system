# Vehicle Service System

A full-stack vehicle service management system built with a React + Vite frontend and a backend API for managing components, vehicles, service issues, billing, and revenue tracking.

## Features

- Component registration and pricing management
- Vehicle repair tracking
- Issue reporting and estimation
- Billing and payment workflow
- Revenue summary and charts

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS

### Backend
- Python
- Django
- Django REST Framework

## Project Structure

```bash
vehicle-service-system/
├── backend/
├── frontend/
└── README.md
```

## Prerequisites

Make sure the following are installed on your machine:

- Python 3.10+  
- pip  
- Node.js 18+  
- npm  

## Backend Setup

1. Open a terminal and move to the backend folder:

```bash
cd backend
```

2. Create a virtual environment:

### Windows
```bash
python -m venv venv
venv\Scripts\activate
```

### macOS/Linux
```bash
python3 -m venv venv
source venv/bin/activate
```

3. Install backend dependencies:

```bash
pip install -r requirements.txt
```

4. Apply database migrations:

```bash
python manage.py migrate
```

5. Start the backend development server:

```bash
python manage.py runserver
```

The backend server will run at:

```bash
http://127.0.0.1:8000/
```

## Frontend Setup

1. Open a new terminal and move to the frontend folder:

```bash
cd frontend
```

2. Install frontend dependencies:

```bash
npm install
```

3. Start the frontend development server:

```bash
npm run dev
```

The frontend server will run at:

```bash
http://localhost:5173/
```

## API Configuration

Make sure the frontend is configured to use the backend API base URL.

Example:

```js
const APIBASE = "http://127.0.0.1:8000";
```

If you are using a separate API client file, update the base URL there before running the frontend.

## Running the Project Locally

To run the full project locally:

1. Start the backend server from the `backend` folder:
```bash
python manage.py runserver
```

2. Start the frontend server from the `frontend` folder:
```bash
npm run dev
```

3. Open the app in your browser:
```bash
http://localhost:5173/
```

## Common Issues

### Frontend import errors
If you get a Vite error like:

```bash
Failed to resolve import
```

check that:
- the file exists in the correct folder
- the import path is correct
- the filename matches case exactly

### Backend connection errors
If API calls fail:
- confirm the Django server is running
- confirm the API base URL is correct
- confirm CORS is configured if frontend and backend run on different ports

## Optional: Create Admin User

If your backend includes Django admin, create a superuser with:

```bash
python manage.py createsuperuser
```

Then log in at:

```bash
http://127.0.0.1:8000/admin/
```

## Notes

- Run backend and frontend in separate terminals.
- Keep the backend server running before testing form submissions from the frontend.
- If you update dependencies, rerun `pip install -r requirements.txt` or `npm install` as needed.