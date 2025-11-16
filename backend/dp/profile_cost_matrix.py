"""
Profile-aware cost matrix calculator using OSRM routes.
Computes cost matrix based on actual route distances/times for different profiles.
"""
from typing import List, Tuple, Optional
from dp.route_service import RouteService

class ProfileCostMatrixCalculator:
    """
    Calculates cost matrix using actual route distances from OSRM.
    Cost is based on route distances for the specified profile.
    Also caches route data for reuse in visualization.
    """
    
    def __init__(self, coordinates: List[Tuple[float, float]], profile: str = "driving"):
        """
        Initialize profile-aware cost matrix calculator.
        
        Args:
            coordinates: List of (lat, lng) tuples
            profile: Routing profile - "driving", "walking", or "cycling"
        """
        self.coordinates = coordinates
        self.profile = profile.lower()
        self.matrix_size = len(coordinates)
        self.route_service = RouteService(provider="osrm", profile=profile)
        self.route_cache = {}  # Cache routes: (i, j) -> route dict
    
    async def compute_cost_matrix_async(self, use_time: bool = False) -> List[List[float]]:
        """
        Compute cost matrix using actual routes from OSRM.
        
        Args:
            use_time: If True, use travel time as cost; otherwise use distance
        
        Returns:
            2D list representing the cost matrix
        """
        n = self.matrix_size
        cost_matrix = [[0.0] * n for _ in range(n)]
        
        # Compute fallback cost matrix for error cases
        from dp.cost_matrix import CostMatrixCalculator
        fallback_calc = CostMatrixCalculator(self.coordinates, distance_metric="haversine")
        fallback_matrix = fallback_calc.compute_cost_matrix()
        
        # Create tasks for all route pairs
        tasks = []
        indices = []
        for i in range(n):
            for j in range(n):
                if i != j:
                    tasks.append(
                        self.route_service.osrm_service.get_route_async(
                            self.coordinates[i],
                            self.coordinates[j]
                        )
                    )
                    indices.append((i, j))
        
        # Fetch all routes concurrently
        import asyncio
        route_results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Process results
        for idx, (i, j) in enumerate(indices):
            route = route_results[idx]
            
            if isinstance(route, Exception) or route is None:
                # Fallback to haversine distance
                cost_matrix[i][j] = fallback_matrix[i][j]
                print(f"Warning: Using fallback distance for {i}->{j}")
            else:
                # Calculate duration based on profile speed
                # Profile-specific speeds (km/h) for calculating travel time
                PROFILE_SPEEDS = {
                    "driving": None,  # Use OSRM duration for driving
                    "walking": 6,     # Fixed: 6 km/h
                    "cycling": 20     # Fixed: 20 km/h
                }
                
                speed = PROFILE_SPEEDS.get(self.profile)
                distance_km = route["distance"]
                osrm_duration = route["duration"]
                
                # Calculate duration based on profile
                if self.profile == "driving" or speed is None:
                    # For driving, use OSRM duration
                    calculated_duration = osrm_duration
                else:
                    # For walking/cycling, calculate from distance using fixed speed
                    # time (hours) = distance (km) / speed (km/h)
                    # time (seconds) = (distance / speed) * 3600
                    if distance_km > 0:
                        calculated_duration = (distance_km / speed) * 3600
                    else:
                        calculated_duration = osrm_duration
                
                # Cache route with calculated duration
                cached_route = {
                    "coordinates": route["coordinates"],
                    "distance": distance_km,
                    "duration": calculated_duration  # Use calculated duration
                }
                self.route_cache[(i, j)] = cached_route
                
                # Use distance or duration as cost
                if use_time:
                    cost = calculated_duration / 60.0  # duration in minutes
                else:
                    cost = distance_km  # distance in km
                cost_matrix[i][j] = cost
        
        return cost_matrix
    
    def get_cached_route(self, i: int, j: int) -> Optional[dict]:
        """
        Get a cached route if available.
        
        Args:
            i: Source index
            j: Destination index
        
        Returns:
            Cached route dict or None
        """
        return self.route_cache.get((i, j))
    
    def get_routes_for_path(self, path: List[int]) -> List[dict]:
        """
        Get cached routes for a path.
        
        Args:
            path: List of indices representing route order
        
        Returns:
            List of route dictionaries
        """
        routes = []
        for i in range(len(path) - 1):
            start_idx = path[i]
            end_idx = path[i + 1]
            
            cached_route = self.get_cached_route(start_idx, end_idx)
            if cached_route:
                routes.append({
                    "from": start_idx,
                    "to": end_idx,
                    "coordinates": cached_route["coordinates"],
                    "distance": cached_route["distance"],
                    "duration": cached_route["duration"]
                })
            else:
                # Fallback to straight line if not cached
                routes.append({
                    "from": start_idx,
                    "to": end_idx,
                    "coordinates": [
                        [self.coordinates[start_idx][0], self.coordinates[start_idx][1]],
                        [self.coordinates[end_idx][0], self.coordinates[end_idx][1]]
                    ],
                    "distance": 0,
                    "duration": 0
                })
        
        return routes

