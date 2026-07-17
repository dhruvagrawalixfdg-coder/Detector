# AI Phishing Detector

An AI-powered phishing website detection system built with React, Tailwind CSS, Node.js, and Express.

## System Flow
`[React Client] → [Load Balancer] → [API Gateway] → [AI Microservice] → [Mock Database]`

https://detector-gum5.onrender.com/

## Project Structure
```
phishing-detector/
├── backend/
│   └── server.js        ← Node.js + Express (API Gateway + AI Logic)
└── frontend/
    └── src/
        ├── App.jsx       ← React frontend
        └── index.css     ← Tailwind CSS v4 styles
```

## Run Locally

### Backend
```bash
cd backend
npm install
node server.js
# Runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

## Built With
- **Frontend**: React.js, Tailwind CSS v4, Vite
- **Backend**: Node.js, Express, CORS
