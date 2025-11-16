function Sidebar({
  points,
  distanceMetric,
  onDistanceMetricChange,
  routingProfile,
  onRoutingProfileChange,
  onOptimize,
  onClear,
  onRemovePoint,
  isLoading,
}) {
  return (
    <div className="w-80 bg-white shadow-lg overflow-y-auto z-10">
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Controls</h2>

        {/* Instructions */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">📌 Instructions</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Click on the map to add delivery locations</li>
            <li>• Add at least 2 points to optimize</li>
            <li>• Maximum 15 points supported</li>
          </ul>
        </div>

        {/* Distance Metric Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Distance Metric
          </label>
          <select
            value={distanceMetric}
            onChange={(e) => onDistanceMetricChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            disabled={points.length > 0}
          >
            <option value="euclidean">Euclidean</option>
            <option value="haversine">Haversine (Great Circle)</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            {distanceMetric === 'euclidean'
              ? 'Straight-line distance (faster)'
              : 'Great-circle distance (more accurate for long distances)'}
          </p>
        </div>

        {/* Routing Profile Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Routing Profile
          </label>
          <select
            value={routingProfile}
            onChange={(e) => onRoutingProfileChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="driving">🚗 Driving</option>
            <option value="walking">🚶 Walking</option>
            <option value="cycling">🚴 Cycling</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            {routingProfile === 'driving'
              ? 'Car routes on roads'
              : routingProfile === 'walking'
              ? 'Footpaths and pedestrian routes'
              : 'Bicycle-friendly routes'}
          </p>
        </div>

        {/* Points List */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800">
              Delivery Locations ({points.length})
            </h3>
            {points.length > 0 && (
              <button
                onClick={onClear}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Clear All
              </button>
            )}
          </div>

          {points.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-4 border-2 border-dashed border-gray-300 rounded">
              No locations added yet
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {points.map((point, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200"
                >
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">
                      Location {index + 1}
                    </div>
                    <div className="text-xs text-gray-600">
                      {point.lat.toFixed(6)}, {point.lng.toFixed(6)}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemovePoint(index)}
                    className="ml-2 text-red-600 hover:text-red-800 font-bold text-lg"
                    title="Remove location"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Optimize Button */}
        <button
          onClick={onOptimize}
          disabled={points.length < 2 || isLoading}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-colors ${
            points.length < 2 || isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Optimizing...
            </span>
          ) : (
            '🚀 Optimize Route'
          )}
        </button>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h4 className="font-semibold text-gray-800 mb-2 text-sm">
            About Bitmask DP
          </h4>
          <p className="text-xs text-gray-600">
            This app uses Bitmask Dynamic Programming to solve the Traveling
            Salesman Problem. The algorithm explores all possible routes and
            finds the optimal path with minimum cost.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Sidebar

