import math
from typing import List, Tuple, Optional
import asyncio

class CostMatrixCalculator:
    """
    Calculates cost matrix between points using different distance metrics.
    Supports Euclidean and Haversine (great-circle) distance calculations.
    """
    
    def __init__(self, coordinates: List[Tuple[float, float]], distance_metric: str = "euclidean"):
        """
        Initialize cost matrix calculator.
        
        Args:
            coordinates: List of (lat, lng) tuples
            distance_metric: "euclidean" or "haversine"
        """
        self.coordinates = coordinates
        self.distance_metric = distance_metric.lower()
        self.matrix_size = len(coordinates)
    
    def haversine_distance(self, point1: Tuple[float, float], point2: Tuple[float, float]) -> float:
        """
        Calculate Haversine distance between two lat/lng points in kilometers.
        Returns distance scaled for display (multiplied by 111 for approximate km).
        """
        lat1, lon1 = point1
        lat2, lon2 = point2
        
        # Convert to radians
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)
        
        # Haversine formula
        a = (
            math.sin(delta_lat / 2) ** 2 +
            math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon / 2) ** 2
        )
        c = 2 * math.asin(math.sqrt(a))
        
        # Earth radius in km (approximate)
        R = 6371.0
        
        # Distance in km
        distance_km = R * c
        
        # Scale for better visualization (approximately km)
        return distance_km
    
    def euclidean_distance(self, point1: Tuple[float, float], point2: Tuple[float, float]) -> float:
        """
        Calculate Euclidean distance between two lat/lng points.
        Note: This is an approximation suitable for small distances.
        """
        lat1, lon1 = point1
        lat2, lon2 = point2
        
        # Approximate conversion (1 degree ≈ 111 km)
        dx = (lat2 - lat1) * 111.0
        dy = (lon2 - lon1) * 111.0 * math.cos(math.radians((lat1 + lat2) / 2))
        
        return math.sqrt(dx * dx + dy * dy)
    
    def compute_cost_matrix(self) -> List[List[float]]:
        """
        Compute cost matrix where cost[i][j] is the distance from point i to point j.
        
        Returns:
            2D list representing the cost matrix
        """
        n = self.matrix_size
        cost_matrix = [[0.0] * n for _ in range(n)]
        
        for i in range(n):
            for j in range(n):
                if i != j:
                    if self.distance_metric == "haversine":
                        cost_matrix[i][j] = self.haversine_distance(
                            self.coordinates[i],
                            self.coordinates[j]
                        )
                    else:  # euclidean
                        cost_matrix[i][j] = self.euclidean_distance(
                            self.coordinates[i],
                            self.coordinates[j]
                        )
                else:
                    cost_matrix[i][j] = 0.0
        
        return cost_matrix

