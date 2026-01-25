import { useState } from 'react';
import imageCompression from 'browser-image-compression';

export default function ExportPanel({
  canvasRef,
  preview1CanvasRef,
  preview2CanvasRef,
  preview3CanvasRef,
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

  const exportCanvas = async (canvas, filename) => {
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
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    if (!canvasRef.current) return;

    setIsExporting(true);

    try {
      // Get clean canvas without controls, passing grayscale option
      const canvas = canvasRef.current.exportCanvas ? canvasRef.current.exportCanvas(grayscaleDesign) : canvasRef.current;
      await exportCanvas(canvas, `product-image-${Date.now()}.${format}`);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export image. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAll = async () => {
    if (!canvasRef.current) return;

    setIsExporting(true);

    try {
      const timestamp = Date.now();

      // Export main canvas
      const mainCanvas = canvasRef.current.exportCanvas ? canvasRef.current.exportCanvas(grayscaleDesign) : canvasRef.current;
      await exportCanvas(mainCanvas, `product-main-${timestamp}.${format}`);

      // Small delay between downloads to ensure they all trigger
      await new Promise(resolve => setTimeout(resolve, 100));

      // Export preview 1 if it exists
      if (preview1CanvasRef?.current) {
        const preview1Canvas = preview1CanvasRef.current.exportCanvas(grayscaleDesign);
        if (preview1Canvas) {
          await exportCanvas(preview1Canvas, `product-variation-1-${timestamp}.${format}`);
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      // Export preview 2 if it exists
      if (preview2CanvasRef?.current) {
        const preview2Canvas = preview2CanvasRef.current.exportCanvas(grayscaleDesign);
        if (preview2Canvas) {
          await exportCanvas(preview2Canvas, `product-variation-2-${timestamp}.${format}`);
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      // Export preview 3 if it exists
      if (preview3CanvasRef?.current) {
        const preview3Canvas = preview3CanvasRef.current.exportCanvas(grayscaleDesign);
        if (preview3Canvas) {
          await exportCanvas(preview3Canvas, `product-variation-3-${timestamp}.${format}`);
        }
      }
    } catch (error) {
      console.error('Export all failed:', error);
      alert('Failed to export all images. Please try again.');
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

        {/* Export Buttons */}
        <button
          onClick={handleExport}
          disabled={disabled || isExporting}
          className="w-full px-6 py-3 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg"
        >
          {isExporting ? 'Exporting...' : 'Export Main Image'}
        </button>

        <button
          onClick={handleExportAll}
          disabled={disabled || isExporting}
          className="w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg"
        >
          {isExporting ? 'Exporting...' : 'Export All Images'}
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
