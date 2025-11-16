import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet'
import { Icon } from 'leaflet'
import { useEffect } from 'react'
import 'leaflet/dist/leaflet.css'

// Fix for default marker icons in React-Leaflet
delete Icon.Default.prototype._getIconUrl
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Component to handle map click events
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng
      onMapClick(lat, lng)
    },
  })
  return null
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

// Profile-specific speeds (km/h) for calculating travel time
const PROFILE_SPEEDS = {
  driving: null, // Use OSRM duration for driving (varies with traffic/roads)
  walking: 6,    // Fixed: 6 km/h
  cycling: 20    // Fixed: 20 km/h
}

// Calculate travel time based on profile and distance
const calculateSegmentTime = (distance, duration, profile) => {
  if (!distance || distance === 0) return duration || 0
  
  const speed = PROFILE_SPEEDS[profile]
  
  if (profile === 'driving' || !speed) {
    // For driving, use OSRM duration
    return duration || 0
  } else {
    // For walking/cycling, calculate from distance using fixed speed
    // time (hours) = distance (km) / speed (km/h)
    // time (seconds) = (distance / speed) * 3600
    return (distance / speed) * 3600
  }
}

function MapView({ points, optimalRoute, onMapClick }) {
  // Default center (can be adjusted based on points)
  const defaultCenter = [12.9716, 77.5946] // Bangalore, India
  const defaultZoom = 12

  // Calculate center based on points if available
  const center = points.length > 0
    ? [
        points.reduce((sum, p) => sum + p.lat, 0) / points.length,
        points.reduce((sum, p) => sum + p.lng, 0) / points.length,
      ]
    : defaultCenter

  // Get route polyline coordinates - use actual routes if available, else fallback to straight lines
  const routeSegments = optimalRoute?.route_segments || []
  const hasActualRoutes = routeSegments.length > 0

  // Fallback to straight line if no actual routes
  const fallbackPolyline = optimalRoute && !hasActualRoutes
    ? optimalRoute.optimal_route.map((index) => [
        points[index].lat,
        points[index].lng,
      ])
    : []

  // Create start marker icon (green)
  const startIcon = new Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  })

  // Create end marker icon (red)
  const endIcon = new Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  })

  // Regular blue marker icon
  const regularIcon = new Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  })

  return (
    <MapContainer
      center={center}
      zoom={defaultZoom}
      style={{ height: '100%', width: '100%' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Map click handler */}
      <MapClickHandler onMapClick={onMapClick} />

      {/* Display all points */}
      {points.map((point, index) => {
        let icon = regularIcon
        if (optimalRoute && optimalRoute.optimal_route.length > 0) {
          const routeIndex = optimalRoute.optimal_route.indexOf(index)
          if (routeIndex === 0) {
            icon = startIcon // Start point (green)
          } else if (routeIndex === optimalRoute.optimal_route.length - 1) {
            icon = endIcon // End point (red)
          }
        }

        // Get segment info for this stop
        const getStopSegment = () => {
          if (!optimalRoute?.route_segments) return null
          
          const routeIndex = optimalRoute.optimal_route.indexOf(index)
          if (routeIndex < 0 || routeIndex >= optimalRoute.optimal_route.length - 1) return null
          
          // Find segment that ends at this stop
          return optimalRoute.route_segments.find(seg => seg.to_index === index) || null
        }

        const stopSegment = getStopSegment()
        const stopDistance = stopSegment?.distance || null
        // Backend already calculates duration using fixed speeds for walking/cycling
        const stopDuration = stopSegment?.duration || null

        return (
          <Marker key={index} position={[point.lat, point.lng]} icon={icon}>
            <Popup>
              <div className="text-center">
                <strong>Location {index + 1}</strong>
                <br />
                {point.lat.toFixed(6)}, {point.lng.toFixed(6)}
                {optimalRoute && (
                  <>
                    <br />
                    <span className="text-blue-600 font-semibold">
                      Stop {optimalRoute.optimal_route.indexOf(index) + 1}
                    </span>
                    {(stopDuration || stopDistance) && (
                      <>
                        <br />
                        <div className="text-xs text-gray-600 mt-1 space-y-0.5">
                          {stopDistance && (
                            <div>
                              Distance: {stopDistance.toFixed(2)} km
                            </div>
                          )}
                          {stopDuration && (
                            <div>
                              Time: {formatDuration(stopDuration)}
                              {optimalRoute.routing_profile && (
                                <span className="ml-1 text-gray-500">
                                  ({optimalRoute.routing_profile === 'driving' ? '🚗' : 
                                    optimalRoute.routing_profile === 'walking' ? '🚶' : 
                                    optimalRoute.routing_profile === 'cycling' ? '🚴' : ''})
                                </span>
                              )}
                            </div>
                          )}
                          {stopDistance && stopDuration && stopDuration > 0 && (
                            <div className="text-gray-500 text-[10px]">
                              Speed: {(stopDistance / (stopDuration / 3600)).toFixed(1)} km/h
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </Popup>
          </Marker>
        )
      })}

      {/* Draw actual road routes if available */}
      {hasActualRoutes && routeSegments.map((segment, idx) => (
        <Polyline
          key={`route-segment-${idx}`}
          positions={segment.coordinates}
          pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.8 }}
        />
      ))}

      {/* Fallback to straight lines if actual routes not available */}
      {!hasActualRoutes && fallbackPolyline.length > 1 && (
        <Polyline
          positions={fallbackPolyline}
          pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.8, dashArray: '5, 10' }}
        />
      )}
    </MapContainer>
  )
}

export default MapView

