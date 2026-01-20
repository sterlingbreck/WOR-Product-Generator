import { useState } from 'react';
import imageCompression from 'browser-image-compression';

export default function ExportPanel({
  canvasRef,
  backgroundImage,
  shirtImage,
  designImage,
  grayscaleDesign,
  onGrayscaleChange,
  disabled
}) {
  const [format, setFormat] = useState('png');
  const [quality, setQuality] = useState(0.9);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!canvasRef.current) return;

    setIsExporting(true);

    try {
      // Get clean canvas without controls, passing grayscale option
      const canvas = canvasRef.current.exportCanvas ? canvasRef.current.exportCanvas(grayscaleDesign) : canvasRef.current;

      // Convert canvas to blob
      const blob = await new Promise((resolve) => {
        if (format === 'png') {
          canvas.toBlob(resolve, 'image/png');
        } else {
          canvas.toBlob(resolve, 'image/jpeg', quality);
        }
      });

      // Compress image if needed
      const options = {
        maxSizeMB: 10,
        maxWidthOrHeight: 4096,
        useWebWorker: true,
        fileType: format === 'png' ? 'image/png' : 'image/jpeg'
      };

      let finalBlob = blob;

      // Only compress if file is larger than 2MB
      if (blob.size > 2 * 1024 * 1024) {
        const file = new File([blob], 'image.' + format, { type: blob.type });
        const compressedFile = await imageCompression(file, options);
        finalBlob = compressedFile;
      }

      // Download image
      const url = URL.createObjectURL(finalBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `product-image-${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export image. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-orange-500 space-y-4">
      <h3 className="text-lg font-semibold text-black">Export Settings</h3>

      <div className="space-y-4">
        {/* Format Selection */}
        <div>
          <label className="block text-sm font-medium text-black mb-2">
            Output Format
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="format"
                value="png"
                checked={format === 'png'}
                onChange={(e) => setFormat(e.target.value)}
                disabled={disabled}
                className="mr-2 accent-orange-500"
              />
              <span className="text-sm text-gray-800">PNG (with transparency)</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="format"
                value="jpg"
                checked={format === 'jpg'}
                onChange={(e) => setFormat(e.target.value)}
                disabled={disabled}
                className="mr-2 accent-orange-500"
              />
              <span className="text-sm text-gray-800">JPG (smaller size)</span>
            </label>
          </div>
        </div>

        {/* Grayscale Toggle */}
        <div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={grayscaleDesign}
              onChange={(e) => onGrayscaleChange(e.target.checked)}
              disabled={disabled}
              className="w-4 h-4 text-orange-500 accent-orange-500 rounded focus:ring-orange-500 disabled:opacity-50"
            />
            <span className="text-sm font-medium text-black">
              Convert design to grayscale
            </span>
          </label>
          <p className="text-xs text-gray-600 mt-1 ml-6">
            Live preview - see changes on canvas instantly
          </p>
        </div>

        {/* Quality Slider (only for JPG) */}
        {format === 'jpg' && (
          <div>
            <label className="block text-sm font-medium text-black mb-1">
              Quality: {Math.round(quality * 100)}%
            </label>
            <input
              type="range"
              min="0.5"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              disabled={disabled}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500 disabled:opacity-50"
            />
            <p className="text-xs text-gray-600 mt-1">
              Higher quality = larger file size
            </p>
          </div>
        )}

        {/* Export Button */}
        <button
          onClick={handleExport}
          disabled={disabled || isExporting}
          className="w-full px-6 py-3 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg"
        >
          {isExporting ? 'Exporting...' : 'Export Image'}
        </button>

        {!disabled && (
          <p className="text-xs text-gray-600 text-center">
            Images are compressed automatically for optimal file size
          </p>
        )}
      </div>
    </div>
  );
}
