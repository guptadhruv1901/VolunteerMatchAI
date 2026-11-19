# VolunteerMatch AI – Deployment & DevOps Guide
**Bloom's Taxonomy Objective 8: Create and Present a Deployable Solution**  
*Level: Create*

---

## 1. Quick Local Development Launch

### Prerequisites
- Node.js v18+ or v20+
- Python 3.10+
- Git

### Step-by-Step Launch
1. **Start Python AI Matching Microservice:**
   ```powershell
   cd ai-service
   pip install -r requirements.txt
   uvicorn app.main:app --port 8000 --reload
   ```
   *Microservice live at: `http://localhost:8000` (Docs at `/docs`)*

2. **Start Node.js Express REST API Gateway:**
   ```powershell
   cd server
   npm install
   npm run seed    # Seeds demo accounts and 13 collections
   npm start       # Autonomous embedded MongoDB starts if no external URI
   ```
   *Gateway live at: `http://localhost:5000` (API Docs at `/api/docs`)*

3. **Start React Vite Frontend:**
   ```powershell
   cd client
   npm install
   npm run dev
   ```
   *Client live at: `http://localhost:3000`*

---

## 2. Docker Compose Deployment
To launch the entire platform containerized with a single command:

```bash
docker-compose up --build
```

Services spawned:
- `volunteermatch-client`: Port 3000 (Nginx reverse proxy)
- `volunteermatch-server`: Port 5000 (Express REST API)
- `volunteermatch-ai-service`: Port 8000 (Python FastAPI)

---

## 3. Production Cloud Deployment (Vercel + Render + MongoDB Atlas)

### A. Frontend (Vercel)
- Deploy the `/client` directory.
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variables:
  - `VITE_API_BASE_URL`: `https://your-backend.onrender.com/api`

### B. Node.js Backend (Render or Railway)
- Root Directory: `/server`
- Build Command: `npm install`
- Start Command: `node server.js`
- Environment Variables:
  - `PORT`: `5000`
  - `NODE_ENV`: `production`
  - `JWT_SECRET`: `your-production-jwt-secret`
  - `MONGODB_URI`: `mongodb+srv://user:pass@cluster.mongodb.net/volunteermatch`
  - `PYTHON_SERVICE_URL`: `https://your-python-service.onrender.com`
  - `GEMINI_API_KEY`: *(optional, unlocks live cloud LLM)*
  - `OPENAI_API_KEY`: *(optional)*

### C. Python AI Microservice (Render or Railway)
- Root Directory: `/ai-service`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
