from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import time
from dp.route_optimizer import RouteOptimizer
from dp.cost_matrix import CostMatrixCalculator
from dp.route_service import RouteService

app = FastAPI(title="Smart Delivery Route Optimizer API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Point(BaseModel):
    lat: float
    lng: float

class RouteOptimizationRequest(BaseModel):
    points: List[Point]
    use_traffic_weights: Optional[bool] = False
    distance_metric: Optional[str] = "euclidean"  # "euclidean" or "haversine"
    routing_profile: Optional[str] = "driving"  # "driving", "walking", or "cycling"

class RouteSegment(BaseModel):
    from_index: int
    to_index: int
    coordinates: List[List[float]]  # [[lat, lng], ...]
    distance: float
    duration: float

class RouteOptimizationResponse(BaseModel):
    optimal_route: List[int]
    total_cost: float
    dp_states: int
    execution_time_ms: float
    cost_matrix: List[List[float]]
    route_segments: Optional[List[RouteSegment]] = None  # Actual road routes
    routing_profile: Optional[str] = None  # Profile used for routing

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "Smart Delivery Route Optimizer API"}

@app.post("/optimize-route", response_model=RouteOptimizationResponse)
async def optimize_route(request: RouteOptimizationRequest):
    try:
        if len(request.points) < 2:
            raise HTTPException(
                status_code=400,
                detail="At least 2 points are required for route optimization"
            )
        
        if len(request.points) > 15:
            raise HTTPException(
                status_code=400,
                detail="Maximum 15 points supported due to computational constraints"
            )
        
        # Extract coordinates
        coordinates = [(point.lat, point.lng) for point in request.points]
        
        # Validate routing profile
        valid_profiles = ["driving", "walking", "cycling"]
        routing_profile = request.routing_profile.lower() if request.routing_profile else "driving"
        if routing_profile not in valid_profiles:
            routing_profile = "driving"  # Default fallback
        
        # Calculate cost matrix based on routing profile
        profile_calculator = None
        if routing_profile in valid_profiles:
            # Use profile-aware cost matrix with actual route distances
            from dp.profile_cost_matrix import ProfileCostMatrixCalculator
            profile_calculator = ProfileCostMatrixCalculator(
                coordinates=coordinates,
                profile=routing_profile
            )
            cost_matrix = await profile_calculator.compute_cost_matrix_async(use_time=False)
        else:
            # Fallback to straight-line distances
            cost_calculator = CostMatrixCalculator(
                coordinates=coordinates,
                distance_metric=request.distance_metric
            )
            cost_matrix = cost_calculator.compute_cost_matrix()
        
        # Optimize route using Bitmask DP
        start_time = time.time()
        optimizer = RouteOptimizer(cost_matrix)
        result = optimizer.optimize()
        execution_time_ms = (time.time() - start_time) * 1000
        
        # Get actual road routes for visualization
        # If we have cached routes from cost matrix calculation, reuse them
        # Otherwise, fetch new routes
        route_segments = None
        try:
            if profile_calculator:
                # Reuse cached routes from cost matrix calculation (more efficient)
                print(f"Reusing cached routes for profile {routing_profile}")
                route_segments_data = profile_calculator.get_routes_for_path(result["optimal_route"])
            else:
                # Fetch routes if we didn't compute a profile-based cost matrix
                route_service = RouteService(provider="osrm", profile=routing_profile)
                route_segments_data = await route_service.get_routes_for_path_async(
                    coordinates,
                    result["optimal_route"]
                )
            
            # Profile-specific speeds (km/h) for calculating travel time
            PROFILE_SPEEDS = {
                "driving": None,  # Use OSRM duration for driving
                "walking": 6,     # Fixed: 6 km/h
                "cycling": 20     # Fixed: 20 km/h
            }
            
            speed = PROFILE_SPEEDS.get(routing_profile)
            
            # Convert to response model
            route_segments = []
            for seg in route_segments_data:
                # Add segments that have valid coordinates (at least start and end points)
                if seg.get("coordinates") and len(seg["coordinates"]) >= 2:
                    distance = seg.get("distance", 0)
                    osrm_duration = seg.get("duration", 0)
                    
                    # Calculate duration based on profile
                    if routing_profile == "driving" or speed is None:
                        # For driving, use OSRM duration
                        duration = osrm_duration
                    else:
                        # For walking/cycling, calculate from distance using fixed speed
                        # time (hours) = distance (km) / speed (km/h)
                        # time (seconds) = (distance / speed) * 3600
                        if distance > 0:
                            duration = (distance / speed) * 3600
                        else:
                            duration = osrm_duration  # Fallback to OSRM if distance not available
                    
                    # Log each segment for debugging
                    print(f"Segment {seg['from']}->{seg['to']}: distance={distance:.2f}km, duration={duration:.1f}s (profile={routing_profile}, speed={speed}km/h if fixed), coords={len(seg['coordinates'])}")
                    
                    # Check if this is a valid route (not just a fallback straight line)
                    # Valid routes should have distance > 0 or multiple coordinates
                    if distance > 0 or len(seg["coordinates"]) > 2:
                        route_segments.append(
                            RouteSegment(
                                from_index=seg["from"],
                                to_index=seg["to"],
                                coordinates=seg["coordinates"],
                                distance=distance,
                                duration=duration
                            )
                        )
                    else:
                        print(f"Warning: Skipping segment {seg['from']}->{seg['to']} - appears to be fallback (distance={distance}, duration={duration})")
            
            if not route_segments:
                print(f"Warning: No valid route segments returned for profile {routing_profile}")
                route_segments = None
            else:
                total_duration = sum(seg.duration for seg in route_segments)
                total_distance = sum(seg.distance for seg in route_segments)
                print(f"Successfully fetched {len(route_segments)} route segments for {routing_profile}")
                print(f"  Total duration: {total_duration:.1f}s ({total_duration/60:.1f}min)")
                print(f"  Total distance: {total_distance:.2f}km")
                
        except Exception as e:
            # If route fetching fails, continue without route segments
            # Frontend will fall back to straight lines
            import traceback
            print(f"Error: Could not fetch actual routes for profile {routing_profile}: {e}")
            print(traceback.format_exc())
            route_segments = None
        
        return RouteOptimizationResponse(
            optimal_route=result["optimal_route"],
            total_cost=result["total_cost"],
            dp_states=result["dp_states"],
            execution_time_ms=execution_time_ms,
            cost_matrix=cost_matrix,
            route_segments=route_segments,
            routing_profile=routing_profile if route_segments else None
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

