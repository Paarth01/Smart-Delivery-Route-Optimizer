import { useState, useEffect } from 'react'
import MapView from './components/MapView'
import Sidebar from './components/Sidebar'
import ResultsPanel from './components/ResultsPanel'
import DPExplanationModal from './components/DPExplanationModal'
import { optimizeRoute } from './api/routeService'

function App() {
  const [points, setPoints] = useState([])
  const [optimalRoute, setOptimalRoute] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [distanceMetric, setDistanceMetric] = useState('euclidean')
  const [routingProfile, setRoutingProfile] = useState('driving')
  const [showDPModal, setShowDPModal] = useState(false)
  const [dpStats, setDpStats] = useState(null)

  const handleMapClick = (lat, lng) => {
    setPoints([...points, { lat, lng }])
    setOptimalRoute(null)
    setError(null)
  }

  const handleRoutingProfileChange = (profile) => {
    setRoutingProfile(profile)
    // Clear route when profile changes to prompt re-optimization
    setOptimalRoute(null)
    setError(null)
  }

  const handleClearPoints = () => {
    setPoints([])
    setOptimalRoute(null)
    setError(null)
    setDpStats(null)
  }

  const handleRemovePoint = (index) => {
    const newPoints = points.filter((_, i) => i !== index)
    setPoints(newPoints)
    setOptimalRoute(null)
    setError(null)
  }

  const handleOptimize = async () => {
    if (points.length < 2) {
      setError('Please add at least 2 delivery locations on the map')
      return
    }

    if (points.length > 15) {
      setError('Maximum 15 points supported due to computational constraints')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await optimizeRoute({
        points,
        use_traffic_weights: false,
        distance_metric: distanceMetric,
        routing_profile: routingProfile
      })

      setOptimalRoute(result)
      setDpStats({
        states: result.dp_states,
        executionTime: result.execution_time_ms,
        pointsCount: points.length,
        timeComplexity: `O(2^${points.length} * ${points.length}^2) = O(${Math.pow(2, points.length) * Math.pow(points.length, 2)})`,
        spaceComplexity: `O(2^${points.length} * ${points.length}) = O(${Math.pow(2, points.length) * points.length})`
      })
    } catch (err) {
      setError(err.message || 'Failed to optimize route')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white px-6 py-4 shadow-md">
        <h1 className="text-2xl font-bold">Smart Delivery Route Optimizer</h1>
        <p className="text-blue-100 text-sm mt-1">Bitmask Dynamic Programming Solution</p>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          points={points}
          distanceMetric={distanceMetric}
          onDistanceMetricChange={setDistanceMetric}
          routingProfile={routingProfile}
          onRoutingProfileChange={handleRoutingProfileChange}
          onOptimize={handleOptimize}
          onClear={handleClearPoints}
          onRemovePoint={handleRemovePoint}
          isLoading={isLoading}
        />

        {/* Map Area */}
        <div className="flex-1 relative">
          <MapView
            points={points}
            optimalRoute={optimalRoute}
            onMapClick={handleMapClick}
          />
        </div>
      </div>

      {/* Results Panel */}
      {optimalRoute && (
        <ResultsPanel
          optimalRoute={optimalRoute}
          points={points}
          onExplainDP={() => setShowDPModal(true)}
        />
      )}

      {/* Error Display */}
      {error && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
          <div className="flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-4 text-white hover:text-red-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* DP Explanation Modal */}
      {showDPModal && dpStats && (
        <DPExplanationModal
          stats={dpStats}
          costMatrix={optimalRoute?.cost_matrix}
          onClose={() => setShowDPModal(false)}
        />
      )}
    </div>
  )
}

export default App

