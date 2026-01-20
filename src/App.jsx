import { useState, useRef } from 'react';
import ImageUploader from './components/ImageUploader';
import ImageCanvas from './components/ImageCanvas';
import ExportPanel from './components/ExportPanel';

function App() {
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
  const [backgroundScale, setBackgroundScale] = useState(1);
  const [backgroundOpacity, setBackgroundOpacity] = useState(1);
  const [shirtImage, setShirtImage] = useState(null);
  const [shirtPosition, setShirtPosition] = useState({ x: 0, y: 0 });
  const [shirtScale, setShirtScale] = useState(1);
  const [designImage, setDesignImage] = useState(null);
  const [designPosition, setDesignPosition] = useState({ x: 0, y: 0 });
  const [designScale, setDesignScale] = useState(1);
  const [grayscaleDesign, setGrayscaleDesign] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState(null);
  const canvasRef = useRef(null);

  const handleBackgroundLoad = (imageData) => {
    setBackgroundImage(imageData.image);

    // Always set to a reasonable initial size
    const canvasWidth = 1200;
    const canvasHeight = 1200;

    // Calculate scale to fit background within canvas
    const maxWidth = canvasWidth * 0.9;
    const maxHeight = canvasHeight * 0.9;

    let initialScale = 1;
    if (imageData.width > maxWidth || imageData.height > maxHeight) {
      const scaleX = maxWidth / imageData.width;
      const scaleY = maxHeight / imageData.height;
      initialScale = Math.min(scaleX, scaleY);
    }

    setBackgroundScale(initialScale);

    // Center background on canvas
    const scaledWidth = imageData.width * initialScale;
    const scaledHeight = imageData.height * initialScale;

    setBackgroundPosition({
      x: (canvasWidth - scaledWidth) / 2,
      y: (canvasHeight - scaledHeight) / 2
    });
  };

  const handleShirtLoad = (imageData) => {
    setShirtImage(imageData.image);

    if (backgroundImage) {
      const canvasWidth = Math.min(backgroundImage.width, 1200);
      const canvasHeight = (backgroundImage.height * canvasWidth) / backgroundImage.width;

      // Calculate scale to fit shirt within canvas (with 80% max size)
      const maxWidth = canvasWidth * 0.8;
      const maxHeight = canvasHeight * 0.8;

      let initialScale = 1;
      if (imageData.width > maxWidth || imageData.height > maxHeight) {
        const scaleX = maxWidth / imageData.width;
        const scaleY = maxHeight / imageData.height;
        initialScale = Math.min(scaleX, scaleY);
      }

      setShirtScale(initialScale);

      // Center shirt on canvas
      const scaledWidth = imageData.width * initialScale;
      const scaledHeight = imageData.height * initialScale;

      setShirtPosition({
        x: (canvasWidth - scaledWidth) / 2,
        y: (canvasHeight - scaledHeight) / 2
      });
    } else {
      setShirtPosition({ x: 100, y: 100 });
      setShirtScale(1);
    }
  };

  const handleDesignLoad = (imageData) => {
    setDesignImage(imageData.image);

    if (backgroundImage) {
      const canvasWidth = Math.min(backgroundImage.width, 1200);
      const canvasHeight = (backgroundImage.height * canvasWidth) / backgroundImage.width;

      // Calculate scale to fit design within canvas (with 40% max size for design)
      const maxWidth = canvasWidth * 0.4;
      const maxHeight = canvasHeight * 0.4;

      let initialScale = 1;
      if (imageData.width > maxWidth || imageData.height > maxHeight) {
        const scaleX = maxWidth / imageData.width;
        const scaleY = maxHeight / imageData.height;
        initialScale = Math.min(scaleX, scaleY);
      }

      setDesignScale(initialScale);

      // Center design on canvas
      const scaledWidth = imageData.width * initialScale;
      const scaledHeight = imageData.height * initialScale;

      setDesignPosition({
        x: (canvasWidth - scaledWidth) / 2,
        y: (canvasHeight - scaledHeight) / 2
      });
    } else {
      setDesignPosition({ x: 100, y: 100 });
      setDesignScale(1);
    }
  };

  const handleDeleteLayer = (layer) => {
    if (layer === 'background') {
      setBackgroundImage(null);
      setBackgroundPosition({ x: 0, y: 0 });
      setBackgroundScale(1);
      setBackgroundOpacity(1);
    } else if (layer === 'shirt') {
      setShirtImage(null);
      setShirtPosition({ x: 0, y: 0 });
      setShirtScale(1);
    } else if (layer === 'design') {
      setDesignImage(null);
      setDesignPosition({ x: 0, y: 0 });
      setDesignScale(1);
      setGrayscaleDesign(false);
    }
    setSelectedLayer(null);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all images?')) {
      setBackgroundColor('#ffffff');
      setBackgroundImage(null);
      setBackgroundPosition({ x: 0, y: 0 });
      setBackgroundScale(1);
      setBackgroundOpacity(1);
      setShirtImage(null);
      setShirtPosition({ x: 0, y: 0 });
      setShirtScale(1);
      setDesignImage(null);
      setDesignPosition({ x: 0, y: 0 });
      setDesignScale(1);
      setGrayscaleDesign(false);
      setSelectedLayer(null);
    }
  };

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Product Image Creator
          </h1>
          <p className="text-orange-500 font-medium">
            Layer images together to create professional product photos
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Column - Upload & Canvas */}
          <div className="lg:col-span-3 space-y-6">
            {/* Image Uploaders */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ImageUploader
                onImageLoad={handleBackgroundLoad}
                label="1. Background Image"
                acceptedFormats={{
                  'image/jpeg': ['.jpg', '.jpeg'],
                  'image/png': ['.png']
                }}
                imageType="background"
              />
              <ImageUploader
                onImageLoad={handleShirtLoad}
                label="2. Shirt/Object (PNG)"
                acceptedFormats={{
                  'image/png': ['.png']
                }}
                imageType="shirt"
              />
              <ImageUploader
                onImageLoad={handleDesignLoad}
                label="3. Design (PNG)"
                acceptedFormats={{
                  'image/png': ['.png']
                }}
                imageType="design"
              />
            </div>

            {/* Canvas */}
            <div>
              <ImageCanvas
                ref={canvasRef}
                backgroundColor={backgroundColor}
                backgroundImage={backgroundImage}
                backgroundPosition={backgroundPosition}
                backgroundScale={backgroundScale}
                backgroundOpacity={backgroundOpacity}
                shirtImage={shirtImage}
                shirtPosition={shirtPosition}
                shirtScale={shirtScale}
                designImage={designImage}
                designPosition={designPosition}
                designScale={designScale}
                grayscaleDesign={grayscaleDesign}
                onBackgroundPositionChange={setBackgroundPosition}
                onBackgroundScaleChange={setBackgroundScale}
                onShirtPositionChange={setShirtPosition}
                onShirtScaleChange={setShirtScale}
                onDesignPositionChange={setDesignPosition}
                onDesignScaleChange={setDesignScale}
                selectedLayer={selectedLayer}
                onSelectedLayerChange={setSelectedLayer}
                onDeleteLayer={handleDeleteLayer}
              />
              {(backgroundImage || shirtImage || designImage) && (
                <p className="text-sm text-gray-400 text-center mt-2">
                  Click an image to select it. Drag to move, or drag corner handles to resize. Press Delete or right-click to remove.
                </p>
              )}
            </div>

            {/* Color Picker - Always visible */}
            {!backgroundImage && (
              <div className="bg-white rounded-lg p-12 text-center border-2 border-dashed border-orange-500">
                <svg
                  className="mx-auto h-16 w-16 text-orange-500 mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <h3 className="text-lg font-medium text-black mb-2">
                  No images uploaded yet
                </h3>
                <p className="text-gray-600">
                  Upload a background image to get started
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Export */}
          <div className="space-y-6">
            {/* Background Color Picker */}
            <div className="bg-white p-4 rounded-lg shadow-lg border-2 border-orange-500">
              <h3 className="text-sm font-semibold text-black mb-3">Canvas Background Color</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="w-16 h-10 rounded cursor-pointer border-2 border-orange-500"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 focus:border-orange-500 focus:outline-none rounded text-sm font-mono"
                      placeholder="#ffffff"
                    />
                  </div>
                </div>

                {/* Background Image Opacity */}
                {backgroundImage && (
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-1">
                      Background Image Opacity
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={Math.round(backgroundOpacity * 100)}
                        onChange={(e) => {
                          const value = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                          setBackgroundOpacity(value / 100);
                        }}
                        className="w-20 px-3 py-2 border-2 border-gray-300 focus:border-orange-500 focus:outline-none rounded text-sm text-center"
                      />
                      <span className="text-sm text-gray-700">%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Export Panel */}
            <ExportPanel
              canvasRef={canvasRef}
              backgroundImage={backgroundImage}
              shirtImage={shirtImage}
              designImage={designImage}
              grayscaleDesign={grayscaleDesign}
              onGrayscaleChange={setGrayscaleDesign}
              disabled={!backgroundImage || !shirtImage || !designImage}
            />

            {/* Clear All Button */}
            {(backgroundImage || shirtImage || designImage) && (
              <button
                onClick={handleClearAll}
                className="w-full px-4 py-2 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transition-colors shadow-lg"
              >
                Clear All Images
              </button>
            )}

            {/* Instructions */}
            <div className="bg-white border-2 border-orange-500 rounded-lg p-4 shadow-lg">
              <h4 className="font-semibold text-black mb-2">How to Use:</h4>
              <ol className="text-sm text-gray-800 space-y-1 list-decimal list-inside">
                <li>Upload background image (JPG or PNG)</li>
                <li>Upload shirt/object (PNG with transparency)</li>
                <li>Upload design (PNG with transparency)</li>
                <li>Click an image to select it</li>
                <li>Drag to move or drag corner handles to resize</li>
                <li>Press Delete or right-click to remove a layer</li>
                <li>Toggle grayscale for live preview</li>
                <li>Choose format and export</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-400">
          <p>All image processing happens in your browser. Your images never leave your device.</p>
        </div>
      </div>
    </div>
  );
}

export default App;
