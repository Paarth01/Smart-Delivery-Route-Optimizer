"""
Test script for the route optimizer.
Run with: python test_route_optimizer.py
"""

from dp.route_optimizer import RouteOptimizer
from dp.cost_matrix import CostMatrixCalculator
from utils.test_data import get_example_points

def test_route_optimizer():
    """Test the route optimizer with example data."""
    print("=" * 60)
    print("Smart Delivery Route Optimizer - Test Suite")
    print("=" * 60)
    
    # Get example points
    coordinates = get_example_points()
    print(f"\nTesting with {len(coordinates)} points:")
    for i, (lat, lng) in enumerate(coordinates, 1):
        print(f"  {i}. ({lat:.6f}, {lng:.6f})")
    
    # Test Euclidean distance
    print("\n" + "-" * 60)
    print("Test 1: Euclidean Distance")
    print("-" * 60)
    
    cost_calculator_euclidean = CostMatrixCalculator(
        coordinates=coordinates,
        distance_metric="euclidean"
    )
    cost_matrix_euclidean = cost_calculator_euclidean.compute_cost_matrix()
    
    print("\nCost Matrix (Euclidean):")
    print("   ", end="")
    for i in range(len(coordinates)):
        print(f"   {i+1}  ", end="")
    print()
    for i, row in enumerate(cost_matrix_euclidean):
        print(f"{i+1}  ", end="")
        for cost in row:
            print(f"{cost:6.2f} ", end="")
        print()
    
    optimizer_euclidean = RouteOptimizer(cost_matrix_euclidean)
    result_euclidean = optimizer_euclidean.optimize()
    
    print(f"\nOptimal Route: {result_euclidean['optimal_route']}")
    print(f"Total Cost: {result_euclidean['total_cost']:.2f} km")
    print(f"DP States Explored: {result_euclidean['dp_states']}")
    
    # Test Haversine distance
    print("\n" + "-" * 60)
    print("Test 2: Haversine Distance")
    print("-" * 60)
    
    cost_calculator_haversine = CostMatrixCalculator(
        coordinates=coordinates,
        distance_metric="haversine"
    )
    cost_matrix_haversine = cost_calculator_haversine.compute_cost_matrix()
    
    optimizer_haversine = RouteOptimizer(cost_matrix_haversine)
    result_haversine = optimizer_haversine.optimize()
    
    print(f"\nOptimal Route: {result_haversine['optimal_route']}")
    print(f"Total Cost: {result_haversine['total_cost']:.2f} km")
    print(f"DP States Explored: {result_haversine['dp_states']}")
    
    print("\n" + "=" * 60)
    print("Test Complete!")
    print("=" * 60)

if __name__ == "__main__":
    test_route_optimizer()

