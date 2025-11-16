# Quick Start Guide

## 🚀 Fastest Way to Run

### Option 1: Docker Compose (Recommended)

```bash
# Build and run everything
docker-compose up --build

# Access:
# - Frontend: http://localhost:3000
# - Backend: http://localhost:8000
```

### Option 2: Local Development

#### Terminal 1: Backend

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

**Linux/Mac:**
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

#### Terminal 2: Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🧪 Test the Backend

**Windows (PowerShell):**
```powershell
# Health check
Invoke-WebRequest -Uri http://localhost:8000/health

# Test route optimization
$body = @{
    points = @(
        @{lat=12.9716; lng=77.5946},
        @{lat=12.9352; lng=77.6245},
        @{lat=12.9279; lng=77.6271}
    )
    distance_metric = "euclidean"
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:8000/optimize-route -Method POST -Body $body -ContentType "application/json"
```

**Linux/Mac:**
```bash
# Health check
curl http://localhost:8000/health

# Test route optimization
curl -X POST http://localhost:8000/optimize-route \
  -H "Content-Type: application/json" \
  -d '{
    "points": [
      {"lat": 12.9716, "lng": 77.5946},
      {"lat": 12.9352, "lng": 77.6245},
      {"lat": 12.9279, "lng": 77.6271}
    ],
    "distance_metric": "euclidean"
  }'
```

## 📱 Using the App

1. **Open** http://localhost:3000
2. **Click** on the map to add delivery locations
3. **Select** distance metric (Euclidean or Haversine)
4. **Click** "🚀 Optimize Route" button
5. **View** the optimal route on the map
6. **Click** "📊 Explain DP" for algorithm details

## 🛠️ Troubleshooting

- **Backend not starting?** Check if port 8000 is free
- **Frontend can't connect?** Verify backend is running
- **Map not loading?** Check internet connection (needs OpenStreetMap tiles)
- **CORS errors?** Ensure backend allows frontend origin

## 📚 More Info

See [README.md](README.md) for detailed documentation.

