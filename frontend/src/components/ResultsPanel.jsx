function ResultsPanel({ optimalRoute, points, onExplainDP }) {
  if (!optimalRoute) return null

  const formatCost = (cost) => {
    return cost.toFixed(2)
  }

  const formatTime = (ms) => {
    if (ms < 1) return `${(ms * 1000).toFixed(2)} μs`
    if (ms < 1000) return `${ms.toFixed(2)} ms`
    return `${(ms / 1000).toFixed(2)} s`
  }

  // Format duration in seconds to human-readable format
  const formatDuration = (seconds) => {
    if (!seconds || seconds === 0) return 'N/A'
    
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`
    } else {
      return `${secs}s`
    }
  }

  // Profile-specific speeds (km/h)
  const PROFILE_SPEEDS = {
    driving: null, // Use OSRM duration for driving (varies with traffic/roads)
    walking: 6,    // Fixed: 6 km/h
    cycling: 20    // Fixed: 20 km/h
  }

  // Calculate travel time: use fixed speeds for walking/cycling, OSRM duration for driving
  const calculateTravelTime = () => {
    if (!optimalRoute.route_segments || optimalRoute.route_segments.length === 0) {
      return 0
    }

    const profile = optimalRoute.routing_profile
    const speed = PROFILE_SPEEDS[profile]

    if (profile === 'driving' || !speed) {
      // For driving, use OSRM duration (already in route segments)
      return optimalRoute.route_segments.reduce((sum, segment) => sum + (segment.duration || 0), 0)
    } else {
      // For walking/cycling, calculate from distance using fixed speed
      // time (hours) = distance (km) / speed (km/h)
      // time (seconds) = (distance / speed) * 3600
      const totalDistance = optimalRoute.route_segments.reduce((sum, segment) => sum + (segment.distance || 0), 0)
      return (totalDistance / speed) * 3600  // Convert to seconds
    }
  }

  const totalTravelTime = calculateTravelTime()

  // Calculate total route distance from actual routes (if available)
  const totalRouteDistance = optimalRoute.route_segments?.reduce((sum, segment) => sum + (segment.distance || 0), 0) || 0
  const hasActualRouteDistance = totalRouteDistance > 0

  // Calculate average speed based on profile
  const calculateAverageSpeed = () => {
    if (!totalTravelTime || !totalRouteDistance || totalTravelTime === 0 || totalRouteDistance === 0) {
      return null
    }
    // Speed in km/h: distance (km) / time (hours)
    const timeInHours = totalTravelTime / 3600
    const avgSpeed = totalRouteDistance / timeInHours
    return avgSpeed
  }

  const averageSpeed = calculateAverageSpeed()

  // Get profile-specific speed context
  const getProfileSpeedInfo = (profile) => {
    if (!profile) return null
    
    const speedRanges = {
      driving: { min: 30, max: 120, unit: 'km/h', description: 'Typical car speeds' },
      walking: { avg: 6, unit: 'km/h', description: 'Average walking pace' },
      cycling: { avg: 20, unit: 'km/h', description: 'Typical cycling speeds' }
    }
    
    return speedRanges[profile] || null
  }

  const profileSpeedInfo = optimalRoute.routing_profile ? getProfileSpeedInfo(optimalRoute.routing_profile) : null

  const routeSequence = optimalRoute.optimal_route.map((index) => `Location ${index + 1}`).join(' → ')

  return (
    <div className="bg-white border-t border-gray-200 shadow-lg p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center gap-4">
          {/* Total Distance */}
          <div className="flex-1 min-w-[200px]">
            <div className="text-sm text-gray-600 mb-1">
              {hasActualRouteDistance ? 'Actual Route Distance' : 'Total Route Distance'}
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {hasActualRouteDistance ? formatCost(totalRouteDistance) : formatCost(optimalRoute.total_cost)} km
            </div>
            {hasActualRouteDistance && (
              <div className="text-xs text-gray-500 mt-0.5">
                (straight-line: {formatCost(optimalRoute.total_cost)} km)
              </div>
            )}
          </div>

          {/* Execution Time */}
          <div className="flex-1 min-w-[200px]">
            <div className="text-sm text-gray-600 mb-1">Computation Time</div>
            <div className="text-2xl font-bold text-green-600">
              {formatTime(optimalRoute.execution_time_ms)}
            </div>
          </div>

          {/* Travel Time */}
          <div className="flex-1 min-w-[220px]">
            <div className="text-sm text-gray-600 mb-1 flex items-center gap-1">
              Estimated Travel Time
              {optimalRoute.routing_profile && (
                <span className="text-xs">
                  ({optimalRoute.routing_profile === 'driving' ? '🚗' : 
                    optimalRoute.routing_profile === 'walking' ? '🚶' : 
                    optimalRoute.routing_profile === 'cycling' ? '🚴' : ''} {optimalRoute.routing_profile})
                </span>
              )}
            </div>
            <div className="text-2xl font-bold text-orange-600">
              {formatDuration(totalTravelTime)}
            </div>
            {optimalRoute.route_segments && optimalRoute.route_segments.length > 0 && (
              <div className="text-xs text-gray-500 mt-0.5 space-y-0.5">
                <div>(from actual {optimalRoute.routing_profile || 'routes'})</div>
                {averageSpeed && (
                  <div className="font-medium text-orange-700">
                    Avg: {averageSpeed.toFixed(1)} km/h
                  </div>
                )}
                {profileSpeedInfo && (
                  <div className="text-gray-400 text-[10px]">
                    {profileSpeedInfo.avg 
                      ? `Fixed: ${profileSpeedInfo.avg} km/h`
                      : `Typical: ${profileSpeedInfo.min}-${profileSpeedInfo.max} km/h`}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Routing Profile Indicator */}
          {optimalRoute.routing_profile && (
            <div className="flex-1 min-w-[150px]">
              <div className="text-sm text-gray-600 mb-1">Profile</div>
              <div className="text-lg font-semibold text-gray-700">
                {optimalRoute.routing_profile === 'driving' ? '🚗' : 
                 optimalRoute.routing_profile === 'walking' ? '🚶' : 
                 optimalRoute.routing_profile === 'cycling' ? '🚴' : ''}
                {' '}
                <span className="capitalize">{optimalRoute.routing_profile}</span>
              </div>
            </div>
          )}

          {/* DP States */}
          <div className="flex-1 min-w-[200px]">
            <div className="text-sm text-gray-600 mb-1">DP States Explored</div>
            <div className="text-2xl font-bold text-purple-600">
              {optimalRoute.dp_states.toLocaleString()}
            </div>
          </div>

          {/* Route Sequence */}
          <div className="flex-1 min-w-[300px]">
            <div className="text-sm text-gray-600 mb-1">Optimal Route</div>
            <div className="text-sm font-semibold text-gray-800 truncate" title={routeSequence}>
              {routeSequence}
            </div>
          </div>

          {/* Explain DP Button */}
          <div>
            <button
              onClick={onExplainDP}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              📊 Explain DP
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResultsPanel

