# Smart Delivery Route Optimizer

A full-stack web application that computes the most cost-efficient delivery route across multiple locations using **Bitmask Dynamic Programming**. The application features an interactive map, real-time route optimization, and comprehensive visualization of the DP algorithm.

## 🎯 Features

- **Interactive Map**: Click to add delivery locations on a Leaflet map
- **Bitmask DP Algorithm**: Optimally solves the Traveling Salesman Problem (TSP)
- **Route Visualization**: See the optimal route drawn on the map with color-coded markers
- **Distance Metrics**: Choose between Euclidean or Haversine (great-circle) distance
- **DP Explanation Modal**: View detailed statistics about the DP computation including:
  - DP states explored
  - Time and space complexity analysis
  - Cost matrix visualization
  - Step-by-step algorithm explanation
- **Real-time Results**: Instant computation with execution time metrics
- **Clean UI**: Modern, responsive design with TailwindCSS

## 🏗️ Architecture

```
Smart Delivery Route Optimizer/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── dp/
│   │   ├── route_optimizer.py  # Bitmask DP implementation
│   │   └── cost_matrix.py      # Distance calculation (Euclidean/Haversine)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.jsx           # Leaflet map component
│   │   │   ├── Sidebar.jsx           # Input controls
│   │   │   ├── ResultsPanel.jsx      # Results display
│   │   │   └── DPExplanationModal.jsx # DP statistics modal
│   │   ├── api/
│   │   │   └── routeService.js       # API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.11+** (for backend)
- **Node.js 18+** and npm (for frontend)
- **Docker** and **Docker Compose** (optional, for containerized deployment)

### Local Development

#### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
```

3. Activate the virtual environment:
   - **Windows (PowerShell):**
     ```powershell
     .\venv\Scripts\activate
     ```
   - **Windows (CMD):**
     ```cmd
     venv\Scripts\activate
     ```
   - **Linux/Mac:**
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Run the FastAPI server:
```bash
python main.py
```

The backend will be available at `http://localhost:8000`

6. Test the API:
```bash
curl http://localhost:8000/health
```

#### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Docker Deployment

1. Build and run using Docker Compose:
```bash
docker-compose up --build
```

2. Access the application:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`

To run in detached mode:
```bash
docker-compose up -d
```

To stop:
```bash
docker-compose down
```

## 📖 Usage Guide

### Adding Delivery Locations

1. Open the application in your browser
2. Click anywhere on the map to add a delivery location
3. Add at least 2 locations (maximum 15 supported)
4. Locations are numbered and displayed in the sidebar

### Optimizing Route

1. Select a distance metric:
   - **Euclidean**: Straight-line distance (faster, approximate)
   - **Haversine**: Great-circle distance (more accurate for long distances)

2. Click the **"🚀 Optimize Route"** button

3. View results:
   - **Total Route Cost**: Distance in kilometers
   - **Computation Time**: Execution time in milliseconds
   - **DP States Explored**: Number of DP subproblems solved
   - **Optimal Route**: Sequence of locations

4. The optimal route is drawn on the map:
   - **Green marker**: Start location
   - **Red marker**: End location (return to start)
   - **Blue line**: Optimal path

### Understanding the DP Algorithm

Click the **"📊 Explain DP"** button to see:
- Algorithm overview
- Computation statistics
- Time and space complexity analysis
- Step-by-step explanation
- Cost matrix visualization (for ≤8 points)

## 🔧 API Documentation

### POST /optimize-route

Optimize delivery route using Bitmask DP.

**Request Body:**
```json
{
  "points": [
    { "lat": 12.9716, "lng": 77.5946 },
    { "lat": 12.9352, "lng": 77.6245 },
    { "lat": 12.9279, "lng": 77.6271 }
  ],
  "use_traffic_weights": false,
  "distance_metric": "euclidean"
}
```

**Response:**
```json
{
  "optimal_route": [0, 2, 1, 0],
  "total_cost": 15.43,
  "dp_states": 24,
  "execution_time_ms": 2.45,
  "cost_matrix": [[0, 10.2, 5.1], [10.2, 0, 8.3], [5.1, 8.3, 0]]
}
```

### GET /health

Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "service": "Smart Delivery Route Optimizer API"
}
```

## 🧮 Algorithm Details

### Bitmask Dynamic Programming

The algorithm uses a DP table where:
- `dp[mask][i]` = minimum cost to visit all cities in bitmask `mask` ending at city `i`
- `mask` is a bitmask where bit `i` is set if city `i` is visited
- Time Complexity: `O(2^n * n^2)` where `n` is the number of locations
- Space Complexity: `O(2^n * n)`

### State Transitions

```
dp[new_mask][next] = min(dp[mask][i] + cost[i][next])
```

Where:
- `new_mask = mask | (1 << next)` (add next city to mask)
- Transition from state `(mask, i)` to `(new_mask, next)` has cost `cost[i][next]`

### Distance Calculations

**Euclidean Distance:**
- Approximate straight-line distance
- Suitable for small geographic regions
- Faster computation

**Haversine Distance:**
- Great-circle distance on Earth's surface
- More accurate for long distances
- Accounts for Earth's curvature

## 🧪 Example Test Cases

### Test Case 1: 3 Points (Simple)
```python
points = [
    {"lat": 12.9716, "lng": 77.5946},  # Location 1
    {"lat": 12.9352, "lng": 77.6245},  # Location 2
    {"lat": 12.9279, "lng": 77.6271}   # Location 3
]
```

Expected: Route visiting all 3 points with minimum cost, returning to start.

### Test Case 2: 4 Points (Moderate)
```python
points = [
    {"lat": 12.9716, "lng": 77.5946},
    {"lat": 12.9352, "lng": 77.6245},
    {"lat": 12.9279, "lng": 77.6271},
    {"lat": 12.9141, "lng": 77.6416}
]
```

## 📁 Project Structure Details

### Backend (`/backend`)

- **`main.py`**: FastAPI application with route endpoints
- **`dp/route_optimizer.py`**: Bitmask DP implementation
  - `RouteOptimizer` class: Main DP solver
  - `optimize()`: Returns optimal route and cost
  - `_reconstruct_route()`: Backtracks to build route
- **`dp/cost_matrix.py`**: Distance calculations
  - `CostMatrixCalculator` class
  - Supports Euclidean and Haversine metrics

### Frontend (`/frontend`)

- **`src/components/MapView.jsx`**: Interactive Leaflet map
  - Handles map clicks
  - Displays markers and route polyline
- **`src/components/Sidebar.jsx`**: Input controls and point management
- **`src/components/ResultsPanel.jsx`**: Results display with statistics
- **`src/components/DPExplanationModal.jsx`**: Detailed DP explanation
- **`src/api/routeService.js`**: Axios-based API client

## 🐳 Docker Configuration

### Backend Dockerfile
- Based on Python 3.11-slim
- Exposes port 8000
- Runs with uvicorn

### Frontend Dockerfile
- Multi-stage build: Node.js for build, Nginx for serving
- Production-ready static file serving
- Exposes port 80

## 🔍 Troubleshooting

### Backend Issues

1. **Port 8000 already in use:**
   ```bash
   # Change port in main.py or use:
   uvicorn main:app --port 8001
   ```

2. **CORS errors:**
   - Ensure frontend URL is in `allow_origins` in `main.py`
   - Check that backend is running

### Frontend Issues

1. **Cannot connect to backend:**
   - Verify backend is running at `http://localhost:8000`
   - Check `VITE_API_URL` environment variable or `routeService.js` default

2. **Map not loading:**
   - Check internet connection (Leaflet loads tiles from OpenStreetMap)
   - Verify Leaflet CSS is loaded in `index.html`

3. **Dependencies not installing:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### Performance Notes

- **Maximum points**: 15 (due to exponential growth: 2^15 = 32,768 states)
- **Recommended**: 8-10 points for smooth performance
- Larger instances may take several seconds to compute

## 📊 Performance Metrics

For reference, typical execution times:

| Points | DP States | Time (ms) |
|--------|-----------|-----------|
| 3      | 6         | <1        |
| 5      | 80        | 1-2       |
| 8      | 1,024     | 5-10      |
| 10     | 5,120     | 20-50     |
| 12     | 24,576    | 100-300   |
| 15     | 163,840   | 500-2000  |

## 🛠️ Technologies Used

### Backend
- **FastAPI**: Modern Python web framework
- **Python 3.11**: Programming language
- **Uvicorn**: ASGI server

### Frontend
- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Leaflet.js**: Interactive maps
- **React-Leaflet**: React bindings for Leaflet
- **Axios**: HTTP client
- **TailwindCSS**: Utility-first CSS framework

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration
- **Nginx**: Web server (production frontend)

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues, questions, or suggestions, please open an issue on the repository.

---

**Built with ❤️ using Bitmask Dynamic Programming**

