function DPExplanationModal({ stats, costMatrix, onClose }) {
  if (!stats) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-purple-600 text-white px-6 py-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-2xl font-bold">Dynamic Programming Explanation</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-purple-200 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Algorithm Overview */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-3">Algorithm Overview</h3>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-gray-700 mb-2">
                This application uses <strong>Bitmask Dynamic Programming</strong> to solve the
                Traveling Salesman Problem (TSP).
              </p>
              <p className="text-gray-700">
                The algorithm explores all possible routes by maintaining a DP table where{' '}
                <code className="bg-blue-100 px-1 rounded">dp[mask][i]</code> represents the
                minimum cost to visit all cities in the bitmask <code className="bg-blue-100 px-1 rounded">mask</code> ending at city{' '}
                <code className="bg-blue-100 px-1 rounded">i</code>.
              </p>
            </div>
          </section>

          {/* Statistics */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-3">Computation Statistics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600 mb-1">Number of Points</div>
                <div className="text-2xl font-bold text-gray-800">{stats.pointsCount}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600 mb-1">DP States Explored</div>
                <div className="text-2xl font-bold text-purple-600">
                  {stats.states.toLocaleString()}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600 mb-1">Execution Time</div>
                <div className="text-2xl font-bold text-green-600">
                  {stats.executionTime.toFixed(2)} ms
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-600 mb-1">DP Table Size</div>
                <div className="text-sm font-bold text-gray-800">
                  2<sup>{stats.pointsCount}</sup> × {stats.pointsCount} ={' '}
                  {Math.pow(2, stats.pointsCount) * stats.pointsCount}
                </div>
              </div>
            </div>
          </section>

          {/* Complexity Analysis */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-3">Complexity Analysis</h3>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
              <div>
                <div className="font-semibold text-gray-800 mb-1">Time Complexity:</div>
                <div className="text-gray-700 font-mono text-sm bg-white p-2 rounded">
                  {stats.timeComplexity}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  For each of the 2<sup>n</sup> possible subsets (masks), we iterate through all n cities,
                  and for each, we check transitions to all other cities.
                </p>
              </div>
              <div>
                <div className="font-semibold text-gray-800 mb-1">Space Complexity:</div>
                <div className="text-gray-700 font-mono text-sm bg-white p-2 rounded">
                  {stats.spaceComplexity}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  We store a DP table of size 2<sup>n</sup> × n to memoize subproblems.
                </p>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-3">How It Works</h3>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
              <div className="flex items-start gap-3">
                <div className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-sm">
                  1
                </div>
                <div>
                  <div className="font-semibold text-gray-800">Initialization</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Start with <code className="bg-blue-100 px-1 rounded">dp[1][0] = 0</code> (visiting only city 0).
                    All other states are initialized to infinity.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-sm">
                  2
                </div>
                <div>
                  <div className="font-semibold text-gray-800">DP Transitions</div>
                  <div className="text-sm text-gray-600 mt-1">
                    For each mask and ending city, try visiting all unvisited cities:
                    <code className="bg-blue-100 px-1 rounded block mt-1">
                      dp[new_mask][next] = min(dp[mask][i] + cost[i][next])
                    </code>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-sm">
                  3
                </div>
                <div>
                  <div className="font-semibold text-gray-800">Result Extraction</div>
                  <div className="text-sm text-gray-600 mt-1">
                    Find the minimum cost route that visits all cities and returns to the start.
                    Reconstruct the path using parent pointers.
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Cost Matrix Preview */}
          {costMatrix && costMatrix.length <= 8 && (
            <section>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Cost Matrix Preview</h3>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="px-2 py-1 text-left text-gray-700"></th>
                      {costMatrix.map((_, i) => (
                        <th key={i} className="px-2 py-1 text-center text-gray-700 font-semibold">
                          {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {costMatrix.map((row, i) => (
                      <tr key={i} className="border-b border-gray-200">
                        <td className="px-2 py-1 text-gray-700 font-semibold">{i + 1}</td>
                        {row.map((cost, j) => (
                          <td
                            key={j}
                            className={`px-2 py-1 text-center ${
                              i === j ? 'text-gray-400' : 'text-gray-800'
                            }`}
                          >
                            {i === j ? '—' : cost.toFixed(2)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs text-gray-600 mt-2">
                  Values represent distances (km) between locations. Diagonal entries are zero (self-distance).
                </p>
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default DPExplanationModal

