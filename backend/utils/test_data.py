"""
Utility functions for generating test data and example coordinates.
"""

from typing import List, Tuple
import random

def generate_random_points(
    count: int,
    center_lat: float = 12.9716,
    center_lng: float = 77.5946,
    radius_km: float = 5.0
) -> List[Tuple[float, float]]:
    """
    Generate random points around a center location.
    
    Args:
        count: Number of points to generate
        center_lat: Center latitude
        center_lng: Center longitude
        radius_km: Radius in kilometers
    
    Returns:
        List of (lat, lng) tuples
    """
    points = []
    
    # Approximate conversion: 1 degree latitude ≈ 111 km
    # 1 degree longitude ≈ 111 km * cos(latitude)
    lat_delta = radius_km / 111.0
    lng_delta = radius_km / (111.0 * abs(1.0))  # Simplified
    
    for _ in range(count):
        # Generate random point in a circle
        angle = random.uniform(0, 2 * 3.14159)
        distance = random.uniform(0, radius_km)
        
        lat = center_lat + (distance / 111.0) * (distance / radius_km) * random.uniform(-1, 1)
        lng = center_lng + (distance / (111.0 * abs(1.0))) * (distance / radius_km) * random.uniform(-1, 1)
        
        points.append((lat, lng))
    
    return points

def get_example_points() -> List[Tuple[float, float]]:
    """
    Get predefined example points (Bangalore, India area).
    
    Returns:
        List of (lat, lng) tuples
    """
    return [
        (12.9716, 77.5946),  # Bangalore city center
        (12.9352, 77.6245),  # Koramangala
        (12.9279, 77.6271),  # HSR Layout
        (12.9141, 77.6416),  # Bellandur
        (12.8996, 77.5919),  # Electronic City
    ]

if __name__ == "__main__":
    # Example usage
    print("Example points:")
    for i, point in enumerate(get_example_points(), 1):
        print(f"{i}. Lat: {point[0]:.6f}, Lng: {point[1]:.6f}")
    
    print("\nRandom points:")
    random_points = generate_random_points(5)
    for i, point in enumerate(random_points, 1):
        print(f"{i}. Lat: {point[0]:.6f}, Lng: {point[1]:.6f}")

