"""
Route service for fetching actual road routes using OSRM (Open Source Routing Machine).
"""
import requests
import httpx
from typing import List, Tuple, Optional
import time
import asyncio

class OSRMRouteService:
    """
    Service to fetch actual road routes from OSRM API.
    Uses public OSRM demo server or configurable OSRM instance.
    """
    
    def __init__(self, base_url: str = "https://router.project-osrm.org", profile: str = "driving"):
        """
        Initialize OSRM route service.
        
        Args:
            base_url: OSRM server URL (default: public demo server)
            profile: Routing profile - "driving", "walking", or "cycling"
        """
        self.base_url = base_url.rstrip('/')
        self.profile = profile.lower()
        
        # Validate profile
        valid_profiles = ["driving", "walking", "cycling"]
        if self.profile not in valid_profiles:
            raise ValueError(f"Invalid profile '{profile}'. Must be one of: {valid_profiles}")
    
    def get_route(self, start: Tuple[float, float], end: Tuple[float, float]) -> Optional[dict]:
        """
        Get actual road route between two points (synchronous version).
        
        Args:
            start: (lat, lng) tuple for start point
            end: (lat, lng) tuple for end point
        
        Returns:
            Dictionary with route information including geometry (coordinates) and distance,
            or None if route cannot be found
        """
        try:
            lat1, lon1 = start
            lat2, lon2 = end
            
            # OSRM expects longitude, latitude order
            # Profile can be: driving, walking, cycling
            url = f"{self.base_url}/route/v1/{self.profile}/{lon1},{lat1};{lon2},{lat2}"
            params = {
                "overview": "full",  # full geometry
                "geometries": "geojson",  # return GeoJSON format
                "steps": "false"  # we don't need turn-by-turn directions
            }
            
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get("code") == "Ok" and data.get("routes"):
                    route = data["routes"][0]
                    geometry = route.get("geometry", {}).get("coordinates", [])
                    
                    # Convert from [lng, lat] to [lat, lng] for Leaflet
                    coordinates = [[lat, lng] for lng, lat in geometry]
                    
                    return {
                        "coordinates": coordinates,
                        "distance": route.get("distance", 0) / 1000,  # Convert meters to km
                        "duration": route.get("duration", 0)  # Duration in seconds
                    }
            
            return None
        
        except Exception as e:
            print(f"Error fetching route from OSRM: {e}")
            return None
    
    async def get_route_async(self, start: Tuple[float, float], end: Tuple[float, float]) -> Optional[dict]:
        """
        Get actual road route between two points (async version).
        
        Args:
            start: (lat, lng) tuple for start point
            end: (lat, lng) tuple for end point
        
        Returns:
            Dictionary with route information including geometry (coordinates) and distance,
            or None if route cannot be found
        """
        try:
            lat1, lon1 = start
            lat2, lon2 = end
            
            # OSRM expects longitude, latitude order
            # Profile can be: driving, walking, cycling
            url = f"{self.base_url}/route/v1/{self.profile}/{lon1},{lat1};{lon2},{lat2}"
            params = {
                "overview": "full",
                "geometries": "geojson",
                "steps": "false"
            }
            
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.get(url, params=params)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    if data.get("code") == "Ok" and data.get("routes"):
                        route = data["routes"][0]
                        geometry = route.get("geometry", {}).get("coordinates", [])
                        
                        if not geometry:
                            print(f"Warning: Empty geometry for route {self.profile}")
                            return None
                        
                        distance_m = route.get("distance", 0)  # Distance in meters
                        duration_s = route.get("duration", 0)  # Duration in seconds
                        distance_km = distance_m / 1000
                        
                        # Debug: Log duration for verification
                        print(f"OSRM {self.profile}: distance={distance_km:.2f}km, duration={duration_s:.1f}s")
                        
                        # Convert from [lng, lat] to [lat, lng] for Leaflet
                        coordinates = [[lat, lng] for lng, lat in geometry]
                        
                        return {
                            "coordinates": coordinates,
                            "distance": distance_km,
                            "duration": duration_s
                        }
                    else:
                        error_msg = data.get("message", "Unknown error")
                        print(f"Warning: OSRM returned code '{data.get('code')}' for profile {self.profile}: {error_msg}")
                else:
                    print(f"Warning: OSRM API returned status {response.status_code} for profile {self.profile}")
                    try:
                        error_data = response.json()
                        print(f"Error details: {error_data}")
                    except:
                        print(f"Error response: {response.text[:200]}")
            
            return None
        
        except Exception as e:
            print(f"Error fetching route from OSRM: {e}")
            return None
    
    def get_routes_for_path(self, points: List[Tuple[float, float]], path: List[int]) -> List[dict]:
        """
        Get actual routes for a sequence of points following the optimal path (synchronous).
        
        Args:
            points: List of (lat, lng) tuples for all points
            path: List of indices representing the optimal route order
        
        Returns:
            List of route dictionaries, one for each segment in the path
        """
        routes = []
        
        for i in range(len(path) - 1):
            start_idx = path[i]
            end_idx = path[i + 1]
            
            start_point = points[start_idx]
            end_point = points[end_idx]
            
            route = self.get_route(start_point, end_point)
            
            if route:
                routes.append({
                    "from": start_idx,
                    "to": end_idx,
                    "coordinates": route["coordinates"],
                    "distance": route["distance"],
                    "duration": route["duration"]
                })
            else:
                # Fallback to straight line if route cannot be fetched
                routes.append({
                    "from": start_idx,
                    "to": end_idx,
                    "coordinates": [[start_point[0], start_point[1]], [end_point[0], end_point[1]]],
                    "distance": 0,
                    "duration": 0
                })
            
            # Small delay to avoid rate limiting
            time.sleep(0.1)
        
        return routes
    
    async def get_routes_for_path_async(self, points: List[Tuple[float, float]], path: List[int]) -> List[dict]:
        """
        Get actual routes for a sequence of points following the optimal path (async, faster).
        
        Args:
            points: List of (lat, lng) tuples for all points
            path: List of indices representing the optimal route order
        
        Returns:
            List of route dictionaries, one for each segment in the path
        """
        # Create tasks for all route segments
        tasks = []
        for i in range(len(path) - 1):
            start_idx = path[i]
            end_idx = path[i + 1]
            start_point = points[start_idx]
            end_point = points[end_idx]
            tasks.append(self.get_route_async(start_point, end_point))
        
        # Fetch all routes concurrently
        route_results = await asyncio.gather(*tasks, return_exceptions=True)
        
        routes = []
        for i, route in enumerate(route_results):
            start_idx = path[i]
            end_idx = path[i + 1]
            start_point = points[start_idx]
            end_point = points[end_idx]
            
            if isinstance(route, Exception) or route is None:
                # Fallback to straight line if route cannot be fetched
                routes.append({
                    "from": start_idx,
                    "to": end_idx,
                    "coordinates": [[start_point[0], start_point[1]], [end_point[0], end_point[1]]],
                    "distance": 0,
                    "duration": 0
                })
            else:
                routes.append({
                    "from": start_idx,
                    "to": end_idx,
                    "coordinates": route["coordinates"],
                    "distance": route["distance"],
                    "duration": route["duration"]
                })
        
        return routes


class RouteService:
    """
    Main route service that can use different providers.
    Currently supports OSRM.
    """
    
    def __init__(self, provider: str = "osrm", osrm_url: str = "https://router.project-osrm.org", profile: str = "driving"):
        """
        Initialize route service with specified provider.
        
        Args:
            provider: Route provider ("osrm")
            osrm_url: OSRM server URL if using OSRM
            profile: Routing profile - "driving", "walking", or "cycling"
        """
        self.provider = provider.lower()
        self.profile = profile.lower()
        
        if self.provider == "osrm":
            self.osrm_service = OSRMRouteService(osrm_url, profile=profile)
        else:
            raise ValueError(f"Unsupported route provider: {provider}")
    
    def get_routes_for_path(self, points: List[Tuple[float, float]], path: List[int]) -> List[dict]:
        """
        Get actual routes for a path (synchronous).
        
        Args:
            points: List of (lat, lng) tuples
            path: List of indices representing route order
        
        Returns:
            List of route dictionaries
        """
        if self.provider == "osrm":
            return self.osrm_service.get_routes_for_path(points, path)
        else:
            raise ValueError(f"Unsupported provider: {self.provider}")
    
    async def get_routes_for_path_async(self, points: List[Tuple[float, float]], path: List[int]) -> List[dict]:
        """
        Get actual routes for a path (async, faster).
        
        Args:
            points: List of (lat, lng) tuples
            path: List of indices representing route order
        
        Returns:
            List of route dictionaries
        """
        if self.provider == "osrm":
            return await self.osrm_service.get_routes_for_path_async(points, path)
        else:
            raise ValueError(f"Unsupported provider: {self.provider}")

