import { useState } from 'react';
import imageCompression from 'browser-image-compression';

export default function ExportPanel({
  canvasRef,
  previewCanvasRefs,
  previewBackCanvasRefs,
  backgroundImage,
  shirtImage,
  designImage,
  grayscaleDesign,
  onGrayscaleChange,
  disabled,
  backgroundColor,
  onBackgroundColorChange,
  backgroundOpacity,
  onBackgroundOpacityChange,
  hasImages,
  onClearAll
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

      // Export front variations
      for (let i = 0; i < previewCanvasRefs.length; i++) {
        const ref = previewCanvasRefs[i];
        if (ref?.current) {
          const canvas = ref.current.exportCanvas(grayscaleDesign);
          if (canvas) {
            await new Promise(resolve => setTimeout(resolve, 100));
            await exportCanvas(canvas, `front-variation-${i + 1}-${timestamp}.${format}`);
          }
        }
      }

      // Export back variations
      for (let i = 0; i < previewBackCanvasRefs.length; i++) {
        const ref = previewBackCanvasRefs[i];
        if (ref?.current) {
          const canvas = ref.current.exportCanvas(grayscaleDesign);
          if (canvas) {
            await new Promise(resolve => setTimeout(resolve, 100));
            await exportCanvas(canvas, `back-variation-${i + 1}-${timestamp}.${format}`);
          }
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
    <div className="bg-white p-4 rounded-lg shadow-lg border-2 border-orange-500">
      <div className="flex flex-wrap items-center gap-6">
        {/* Title */}
        <h3 className="text-lg font-semibold text-black whitespace-nowrap">Export Settings</h3>

        {/* Background Color */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-black whitespace-nowrap">BG Color:</span>
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => onBackgroundColorChange(e.target.value)}
            className="w-10 h-8 rounded cursor-pointer border-2 border-orange-500"
          />
          <input
            type="text"
            value={backgroundColor}
            onChange={(e) => onBackgroundColorChange(e.target.value)}
            className="w-24 px-2 py-1 border-2 border-gray-300 focus:border-orange-500 focus:outline-none rounded text-sm font-mono"
            placeholder="#ffffff"
          />
        </div>

        {/* Background Image Opacity */}
        {backgroundImage && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-black whitespace-nowrap">BG Opacity:</span>
            <input
              type="number"
              min="0"
              max="100"
              value={Math.round(backgroundOpacity * 100)}
              onChange={(e) => {
                const value = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                onBackgroundOpacityChange(value / 100);
              }}
              className="w-16 px-2 py-1 border-2 border-gray-300 focus:border-orange-500 focus:outline-none rounded text-sm text-center"
            />
            <span className="text-sm text-gray-700">%</span>
          </div>
        )}

        {/* Format Selection */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-black whitespace-nowrap">Format:</span>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="format"
              value="png"
              checked={format === 'png'}
              onChange={(e) => setFormat(e.target.value)}
              disabled={disabled}
              className="mr-1 accent-orange-500"
            />
            <span className="text-sm text-gray-800 whitespace-nowrap">PNG</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="format"
              value="jpg"
              checked={format === 'jpg'}
              onChange={(e) => setFormat(e.target.value)}
              disabled={disabled}
              className="mr-1 accent-orange-500"
            />
            <span className="text-sm text-gray-800 whitespace-nowrap">JPG</span>
          </label>
        </div>

        {/* Grayscale Toggle */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={grayscaleDesign}
            onChange={(e) => onGrayscaleChange(e.target.checked)}
            disabled={disabled}
            className="w-4 h-4 accent-orange-500 disabled:opacity-50"
          />
          <span className="text-sm font-medium text-black whitespace-nowrap">
            Grayscale design
          </span>
        </label>

        {/* Quality Slider (only for JPG) */}
        {format === 'jpg' && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-black whitespace-nowrap">
              Quality: {Math.round(quality * 100)}%
            </span>
            <input
              type="range"
              min="0.5"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              disabled={disabled}
              className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500 disabled:opacity-50"
            />
          </div>
        )}

        {/* Export Buttons */}
        <div className="flex gap-3 ml-auto">
          <button
            onClick={handleExport}
            disabled={disabled || isExporting}
            className="px-5 py-2 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg whitespace-nowrap"
          >
            {isExporting ? 'Exporting...' : 'Export Main Image'}
          </button>

          <button
            onClick={handleExportAll}
            disabled={disabled || isExporting}
            className="px-5 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg whitespace-nowrap"
          >
            {isExporting ? 'Exporting...' : 'Export All Images'}
          </button>

          {hasImages && (
            <button
              onClick={onClearAll}
              className="px-5 py-2 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors shadow-lg whitespace-nowrap"
            >
              Clear All
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
