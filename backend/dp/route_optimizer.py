from typing import List, Dict, Tuple

class RouteOptimizer:
    """
    Bitmask Dynamic Programming solution for the Traveling Salesman Problem (TSP).
    
    Implements dp[mask][i] = minimum cost to visit all cities in 'mask' ending at city 'i'
    
    Time Complexity: O(2^n * n^2)
    Space Complexity: O(2^n * n)
    """
    
    def __init__(self, cost_matrix: List[List[float]]):
        """
        Initialize route optimizer with cost matrix.
        
        Args:
            cost_matrix: 2D list where cost_matrix[i][j] is cost from city i to city j
        """
        self.cost_matrix = cost_matrix
        self.n = len(cost_matrix)
        
        # Validate cost matrix
        if self.n == 0:
            raise ValueError("Cost matrix cannot be empty")
        if self.n == 1:
            raise ValueError("At least 2 cities required")
        
        # Initialize DP table: dp[mask][i] = min cost to visit all cities in mask ending at i
        # mask is a bitmask where bit i is set if city i is visited
        self.mask_size = 1 << self.n  # 2^n possible masks
        self.dp = [[float('inf')] * self.n for _ in range(self.mask_size)]
        self.parent = [[-1] * self.n for _ in range(self.mask_size)]
        
        # DP states explored (for statistics)
        self.dp_states_explored = 0
    
    def optimize(self) -> Dict:
        """
        Find optimal route using Bitmask DP.
        
        Returns:
            Dictionary containing:
            - optimal_route: List of city indices in order
            - total_cost: Total cost of the optimal route
            - dp_states: Number of DP states explored
        """
        # Base case: starting at city 0 with mask containing only city 0
        self.dp[1][0] = 0.0  # mask = 1 (binary: 000...001), starting at city 0
        
        # Fill DP table bottom-up
        for mask in range(1, self.mask_size):
            for i in range(self.n):
                # If current state is unreachable, skip
                if self.dp[mask][i] == float('inf'):
                    continue
                
                self.dp_states_explored += 1
                
                # Try visiting all unvisited cities
                for j in range(self.n):
                    # Check if city j is already visited in this mask
                    if (mask >> j) & 1:
                        continue
                    
                    # Create new mask with city j visited
                    new_mask = mask | (1 << j)
                    new_cost = self.dp[mask][i] + self.cost_matrix[i][j]
                    
                    # Update if we found a better path
                    if new_cost < self.dp[new_mask][j]:
                        self.dp[new_mask][j] = new_cost
                        self.parent[new_mask][j] = i
        
        # Find minimum cost route ending at city 0 after visiting all cities
        all_visited_mask = (1 << self.n) - 1  # All n bits set
        min_cost = float('inf')
        last_city = -1
        
        for i in range(self.n):
            # Cost to return to start (city 0) from city i
            total_cost = self.dp[all_visited_mask][i] + self.cost_matrix[i][0]
            if total_cost < min_cost:
                min_cost = total_cost
                last_city = i
        
        # Reconstruct optimal route
        optimal_route = self._reconstruct_route(all_visited_mask, last_city)
        
        return {
            "optimal_route": optimal_route,
            "total_cost": min_cost,
            "dp_states": self.dp_states_explored
        }
    
    def _reconstruct_route(self, mask: int, last_city: int) -> List[int]:
        """
        Reconstruct the optimal route by backtracking through parent array.
        
        Args:
            mask: Final mask (all cities visited)
            last_city: Last city in the route before returning to start
        
        Returns:
            List of city indices in order (including return to start)
        """
        route = []
        current_mask = mask
        current_city = last_city
        
        # Backtrack to build route in reverse
        while current_mask != 0:
            route.append(current_city)
            
            if self.parent[current_mask][current_city] == -1:
                # Reached the start
                break
            
            prev_city = self.parent[current_mask][current_city]
            # Remove current city from mask
            current_mask = current_mask & ~(1 << current_city)
            current_city = prev_city
        
        # Reverse to get forward route, then add return to start (city 0)
        route.reverse()
        route.append(0)  # Return to starting point
        
        return route

