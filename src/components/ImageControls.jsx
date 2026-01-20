export default function ImageControls({
  overlayPosition,
  overlayScale,
  onPositionChange,
  onScaleChange,
  onReset,
  disabled
}) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Image Controls</h3>

      <div className="space-y-4">
        {/* X Position */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            X Position: {Math.round(overlayPosition.x)}px
          </label>
          <input
            type="range"
            min="0"
            max="1200"
            value={overlayPosition.x}
            onChange={(e) =>
              onPositionChange({ ...overlayPosition, x: Number(e.target.value) })
            }
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
          />
        </div>

        {/* Y Position */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Y Position: {Math.round(overlayPosition.y)}px
          </label>
          <input
            type="range"
            min="0"
            max="1200"
            value={overlayPosition.y}
            onChange={(e) =>
              onPositionChange({ ...overlayPosition, y: Number(e.target.value) })
            }
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
          />
        </div>

        {/* Scale */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Scale: {Math.round(overlayScale * 100)}%
          </label>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.01"
            value={overlayScale}
            onChange={(e) => onScaleChange(Number(e.target.value))}
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
          />
        </div>

        {/* Reset Button */}
        <button
          onClick={onReset}
          disabled={disabled}
          className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Reset Position
        </button>
      </div>
    </div>
  );
}
