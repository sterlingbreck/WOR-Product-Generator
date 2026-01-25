import { useState, useRef } from 'react';
import ImageUploader from './components/ImageUploader';
import ImageCanvas from './components/ImageCanvas';
import PreviewCanvas from './components/PreviewCanvas';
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

  // Preview garment states
  const [preview1ShirtImage, setPreview1ShirtImage] = useState(null);
  const [preview1ShirtPosition, setPreview1ShirtPosition] = useState({ x: 0, y: 0 });
  const [preview1ShirtScale, setPreview1ShirtScale] = useState(1);
  const [preview1DesignPosition, setPreview1DesignPosition] = useState({ x: 0, y: 0 });
  const [preview1DesignScale, setPreview1DesignScale] = useState(1);

  const [preview2ShirtImage, setPreview2ShirtImage] = useState(null);
  const [preview2ShirtPosition, setPreview2ShirtPosition] = useState({ x: 0, y: 0 });
  const [preview2ShirtScale, setPreview2ShirtScale] = useState(1);
  const [preview2DesignPosition, setPreview2DesignPosition] = useState({ x: 0, y: 0 });
  const [preview2DesignScale, setPreview2DesignScale] = useState(1);

  const [preview3ShirtImage, setPreview3ShirtImage] = useState(null);
  const [preview3ShirtPosition, setPreview3ShirtPosition] = useState({ x: 0, y: 0 });
  const [preview3ShirtScale, setPreview3ShirtScale] = useState(1);
  const [preview3DesignPosition, setPreview3DesignPosition] = useState({ x: 0, y: 0 });
  const [preview3DesignScale, setPreview3DesignScale] = useState(1);

  // Preview canvas refs for export
  const preview1CanvasRef = useRef(null);
  const preview2CanvasRef = useRef(null);
  const preview3CanvasRef = useRef(null);

  const handleBackgroundLoad = (imageData) => {
    setBackgroundImage(imageData.image);

    // Always set to a reasonable initial size
    const canvasWidth = 600;
    const canvasHeight = 600;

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
      const canvasWidth = Math.min(backgroundImage.width, 600);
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
      const canvasWidth = Math.min(backgroundImage.width, 600);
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

      const position = {
        x: (canvasWidth - scaledWidth) / 2,
        y: (canvasHeight - scaledHeight) / 2
      };

      setDesignPosition(position);

      // Initialize preview design positions and scales (scaled for 300x300 preview)
      const previewPosition = scalePositionForPreview(position);
      const previewScale = initialScale * 0.5; // Scale down for smaller canvas
      setPreview1DesignPosition(previewPosition);
      setPreview1DesignScale(previewScale);
      setPreview2DesignPosition(previewPosition);
      setPreview2DesignScale(previewScale);
      setPreview3DesignPosition(previewPosition);
      setPreview3DesignScale(previewScale);
    } else {
      setDesignPosition({ x: 100, y: 100 });
      setDesignScale(1);
    }
  };

  // Scaling utility for preview canvases (300x300 vs 600x600)
  const scalePositionForPreview = (position) => ({
    x: position.x * 0.5,
    y: position.y * 0.5
  });

  // Preview garment upload handlers
  const handlePreview1ShirtLoad = (imageData) => {
    setPreview1ShirtImage(imageData.image);

    // Auto-center on 300x300 canvas with max 80% size
    const previewCanvasWidth = 300;
    const previewCanvasHeight = 300;
    const maxWidth = previewCanvasWidth * 0.8;
    const maxHeight = previewCanvasHeight * 0.8;

    let initialScale = 1;
    if (imageData.width > maxWidth || imageData.height > maxHeight) {
      const scaleX = maxWidth / imageData.width;
      const scaleY = maxHeight / imageData.height;
      initialScale = Math.min(scaleX, scaleY);
    }

    setPreview1ShirtScale(initialScale);

    // Center garment on preview canvas
    const scaledWidth = imageData.width * initialScale;
    const scaledHeight = imageData.height * initialScale;

    setPreview1ShirtPosition({
      x: (previewCanvasWidth - scaledWidth) / 2,
      y: (previewCanvasHeight - scaledHeight) / 2
    });

    // Initialize design position/scale from main canvas (scaled for preview)
    if (designImage) {
      setPreview1DesignPosition(scalePositionForPreview(designPosition));
      setPreview1DesignScale(designScale * 0.5);
    }
  };

  const handlePreview2ShirtLoad = (imageData) => {
    setPreview2ShirtImage(imageData.image);

    const previewCanvasWidth = 300;
    const previewCanvasHeight = 300;
    const maxWidth = previewCanvasWidth * 0.8;
    const maxHeight = previewCanvasHeight * 0.8;

    let initialScale = 1;
    if (imageData.width > maxWidth || imageData.height > maxHeight) {
      const scaleX = maxWidth / imageData.width;
      const scaleY = maxHeight / imageData.height;
      initialScale = Math.min(scaleX, scaleY);
    }

    setPreview2ShirtScale(initialScale);

    const scaledWidth = imageData.width * initialScale;
    const scaledHeight = imageData.height * initialScale;

    setPreview2ShirtPosition({
      x: (previewCanvasWidth - scaledWidth) / 2,
      y: (previewCanvasHeight - scaledHeight) / 2
    });

    // Initialize design position/scale from main canvas (scaled for preview)
    if (designImage) {
      setPreview2DesignPosition(scalePositionForPreview(designPosition));
      setPreview2DesignScale(designScale * 0.5);
    }
  };

  const handlePreview3ShirtLoad = (imageData) => {
    setPreview3ShirtImage(imageData.image);

    const previewCanvasWidth = 300;
    const previewCanvasHeight = 300;
    const maxWidth = previewCanvasWidth * 0.8;
    const maxHeight = previewCanvasHeight * 0.8;

    let initialScale = 1;
    if (imageData.width > maxWidth || imageData.height > maxHeight) {
      const scaleX = maxWidth / imageData.width;
      const scaleY = maxHeight / imageData.height;
      initialScale = Math.min(scaleX, scaleY);
    }

    setPreview3ShirtScale(initialScale);

    const scaledWidth = imageData.width * initialScale;
    const scaledHeight = imageData.height * initialScale;

    setPreview3ShirtPosition({
      x: (previewCanvasWidth - scaledWidth) / 2,
      y: (previewCanvasHeight - scaledHeight) / 2
    });

    // Initialize design position/scale from main canvas (scaled for preview)
    if (designImage) {
      setPreview3DesignPosition(scalePositionForPreview(designPosition));
      setPreview3DesignScale(designScale * 0.5);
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

  const handleExportPreview = (canvasRef, filename) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current.exportCanvas(grayscaleDesign);

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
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

      // Reset preview garments
      setPreview1ShirtImage(null);
      setPreview1ShirtPosition({ x: 0, y: 0 });
      setPreview1ShirtScale(1);
      setPreview1DesignPosition({ x: 0, y: 0 });
      setPreview1DesignScale(1);
      setPreview2ShirtImage(null);
      setPreview2ShirtPosition({ x: 0, y: 0 });
      setPreview2ShirtScale(1);
      setPreview2DesignPosition({ x: 0, y: 0 });
      setPreview2DesignScale(1);
      setPreview3ShirtImage(null);
      setPreview3ShirtPosition({ x: 0, y: 0 });
      setPreview3ShirtScale(1);
      setPreview3DesignPosition({ x: 0, y: 0 });
      setPreview3DesignScale(1);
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

            {/* Preview Variations Section */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-white mb-4">
                Product Variations
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Preview 1 */}
                <div className="space-y-3">
                  <PreviewCanvas
                    ref={preview1CanvasRef}
                    onImageLoad={handlePreview1ShirtLoad}
                    backgroundColor={backgroundColor}
                    backgroundImage={backgroundImage}
                    backgroundPosition={scalePositionForPreview(backgroundPosition)}
                    backgroundScale={backgroundScale * 0.5}
                    backgroundOpacity={backgroundOpacity}
                    shirtImage={preview1ShirtImage}
                    shirtPosition={preview1ShirtPosition}
                    shirtScale={preview1ShirtScale}
                    onShirtPositionChange={setPreview1ShirtPosition}
                    onShirtScaleChange={setPreview1ShirtScale}
                    designImage={designImage}
                    designPosition={preview1DesignPosition}
                    designScale={preview1DesignScale}
                    onDesignPositionChange={setPreview1DesignPosition}
                    onDesignScaleChange={setPreview1DesignScale}
                    grayscaleDesign={grayscaleDesign}
                    canvasWidth={300}
                    canvasHeight={300}
                    label="Variation 1"
                  />

                  {preview1ShirtImage && (
                    <button
                      onClick={() => handleExportPreview(preview1CanvasRef, 'variation-1')}
                      className="w-full px-3 py-2 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transition-colors shadow-lg"
                    >
                      Export Variation 1
                    </button>
                  )}
                </div>

                {/* Preview 2 */}
                <div className="space-y-3">
                  <PreviewCanvas
                    ref={preview2CanvasRef}
                    onImageLoad={handlePreview2ShirtLoad}
                    backgroundColor={backgroundColor}
                    backgroundImage={backgroundImage}
                    backgroundPosition={scalePositionForPreview(backgroundPosition)}
                    backgroundScale={backgroundScale * 0.5}
                    backgroundOpacity={backgroundOpacity}
                    shirtImage={preview2ShirtImage}
                    shirtPosition={preview2ShirtPosition}
                    shirtScale={preview2ShirtScale}
                    onShirtPositionChange={setPreview2ShirtPosition}
                    onShirtScaleChange={setPreview2ShirtScale}
                    designImage={designImage}
                    designPosition={preview2DesignPosition}
                    designScale={preview2DesignScale}
                    onDesignPositionChange={setPreview2DesignPosition}
                    onDesignScaleChange={setPreview2DesignScale}
                    grayscaleDesign={grayscaleDesign}
                    canvasWidth={300}
                    canvasHeight={300}
                    label="Variation 2"
                  />

                  {preview2ShirtImage && (
                    <button
                      onClick={() => handleExportPreview(preview2CanvasRef, 'variation-2')}
                      className="w-full px-3 py-2 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transition-colors shadow-lg"
                    >
                      Export Variation 2
                    </button>
                  )}
                </div>

                {/* Preview 3 */}
                <div className="space-y-3">
                  <PreviewCanvas
                    ref={preview3CanvasRef}
                    onImageLoad={handlePreview3ShirtLoad}
                    backgroundColor={backgroundColor}
                    backgroundImage={backgroundImage}
                    backgroundPosition={scalePositionForPreview(backgroundPosition)}
                    backgroundScale={backgroundScale * 0.5}
                    backgroundOpacity={backgroundOpacity}
                    shirtImage={preview3ShirtImage}
                    shirtPosition={preview3ShirtPosition}
                    shirtScale={preview3ShirtScale}
                    onShirtPositionChange={setPreview3ShirtPosition}
                    onShirtScaleChange={setPreview3ShirtScale}
                    designImage={designImage}
                    designPosition={preview3DesignPosition}
                    designScale={preview3DesignScale}
                    onDesignPositionChange={setPreview3DesignPosition}
                    onDesignScaleChange={setPreview3DesignScale}
                    grayscaleDesign={grayscaleDesign}
                    canvasWidth={300}
                    canvasHeight={300}
                    label="Variation 3"
                  />

                  {preview3ShirtImage && (
                    <button
                      onClick={() => handleExportPreview(preview3CanvasRef, 'variation-3')}
                      className="w-full px-3 py-2 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transition-colors shadow-lg"
                    >
                      Export Variation 3
                    </button>
                  )}
                </div>
              </div>
            </div>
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
              preview1CanvasRef={preview1CanvasRef}
              preview2CanvasRef={preview2CanvasRef}
              preview3CanvasRef={preview3CanvasRef}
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
