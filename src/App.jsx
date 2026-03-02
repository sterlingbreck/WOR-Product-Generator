import { useState, useRef } from 'react';
import ImageUploader from './components/ImageUploader';
import ImageCanvas from './components/ImageCanvas';
import PreviewCanvas from './components/PreviewCanvas';
import ExportPanel from './components/ExportPanel';

const NUM_PREVIEWS = 8;

function App() {
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundPosition, setBackgroundPosition] = useState({ x: 0, y: 0 });
  const [backgroundScale, setBackgroundScale] = useState(1);
  const [backgroundOpacity, setBackgroundOpacity] = useState(1);
  const [shirtImage, setShirtImage] = useState(null);
  const [shirtPosition, setShirtPosition] = useState({ x: 0, y: 0 });
  const [shirtScale, setShirtScale] = useState(1);

  // Front design
  const [designImage, setDesignImage] = useState(null);
  const [designPosition, setDesignPosition] = useState({ x: 0, y: 0 });
  const [designScale, setDesignScale] = useState(1);

  // Back design
  const [backDesignImage, setBackDesignImage] = useState(null);
  const [backDesignPosition, setBackDesignPosition] = useState({ x: 0, y: 0 });
  const [backDesignScale, setBackDesignScale] = useState(1);

  const [grayscaleDesign, setGrayscaleDesign] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState(null);
  const canvasRef = useRef(null);

  // Front preview states (indexed 0–7)
  const [previewShirtImages, setPreviewShirtImages] = useState(Array(NUM_PREVIEWS).fill(null));
  const [previewShirtPositions, setPreviewShirtPositions] = useState(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
  const [previewShirtScales, setPreviewShirtScales] = useState(Array(NUM_PREVIEWS).fill(1));
  const [previewDesignPositions, setPreviewDesignPositions] = useState(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
  const [previewDesignScales, setPreviewDesignScales] = useState(Array(NUM_PREVIEWS).fill(1));

  // Back preview states (indexed 0–7)
  const [previewBackShirtImages, setPreviewBackShirtImages] = useState(Array(NUM_PREVIEWS).fill(null));
  const [previewBackShirtPositions, setPreviewBackShirtPositions] = useState(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
  const [previewBackShirtScales, setPreviewBackShirtScales] = useState(Array(NUM_PREVIEWS).fill(1));
  const [previewBackDesignPositions, setPreviewBackDesignPositions] = useState(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
  const [previewBackDesignScales, setPreviewBackDesignScales] = useState(Array(NUM_PREVIEWS).fill(1));

  // Canvas refs — front and back
  const previewCanvasRefs = [
    useRef(null), useRef(null), useRef(null), useRef(null),
    useRef(null), useRef(null), useRef(null), useRef(null),
  ];
  const previewBackCanvasRefs = [
    useRef(null), useRef(null), useRef(null), useRef(null),
    useRef(null), useRef(null), useRef(null), useRef(null),
  ];

  const updatePreviewItem = (setter, index, value) => {
    setter(prev => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const scalePositionForPreview = (position) => ({
    x: position.x * 0.5,
    y: position.y * 0.5
  });

  const handleBackgroundLoad = (imageData) => {
    setBackgroundImage(imageData.image);

    const canvasWidth = 600;
    const canvasHeight = 600;
    const maxWidth = canvasWidth * 0.9;
    const maxHeight = canvasHeight * 0.9;

    let initialScale = 1;
    if (imageData.width > maxWidth || imageData.height > maxHeight) {
      const scaleX = maxWidth / imageData.width;
      const scaleY = maxHeight / imageData.height;
      initialScale = Math.min(scaleX, scaleY);
    }

    setBackgroundScale(initialScale);

    const scaledWidth = imageData.width * initialScale;
    const scaledHeight = imageData.height * initialScale;

    setBackgroundPosition({
      x: (canvasWidth - scaledWidth) / 2,
      y: (canvasHeight - scaledHeight) / 2
    });
  };

  const calcDesignInitials = (imageData) => {
    if (!backgroundImage) return { position: { x: 100, y: 100 }, scale: 1 };

    const canvasWidth = Math.min(backgroundImage.width, 600);
    const canvasHeight = (backgroundImage.height * canvasWidth) / backgroundImage.width;
    const maxWidth = canvasWidth * 0.4;
    const maxHeight = canvasHeight * 0.4;

    let initialScale = 1;
    if (imageData.width > maxWidth || imageData.height > maxHeight) {
      const scaleX = maxWidth / imageData.width;
      const scaleY = maxHeight / imageData.height;
      initialScale = Math.min(scaleX, scaleY);
    }

    const scaledWidth = imageData.width * initialScale;
    const scaledHeight = imageData.height * initialScale;

    const position = {
      x: (canvasWidth - scaledWidth) / 2,
      y: (canvasHeight - scaledHeight) / 2
    };

    return { position, scale: initialScale };
  };

  const handleDesignLoad = (imageData) => {
    setDesignImage(imageData.image);

    const { position, scale } = calcDesignInitials(imageData);
    setDesignPosition(position);
    setDesignScale(scale);

    if (backgroundImage) {
      const previewPosition = scalePositionForPreview(position);
      const previewScale = scale * 0.5;
      setPreviewDesignPositions(Array(NUM_PREVIEWS).fill(previewPosition));
      setPreviewDesignScales(Array(NUM_PREVIEWS).fill(previewScale));
    }
  };

  const handleBackDesignLoad = (imageData) => {
    setBackDesignImage(imageData.image);

    const { position, scale } = calcDesignInitials(imageData);
    setBackDesignPosition(position);
    setBackDesignScale(scale);

    if (backgroundImage) {
      const previewPosition = scalePositionForPreview(position);
      const previewScale = scale * 0.5;
      setPreviewBackDesignPositions(Array(NUM_PREVIEWS).fill(previewPosition));
      setPreviewBackDesignScales(Array(NUM_PREVIEWS).fill(previewScale));
    }
  };

  const handlePreviewShirtLoad = (index, imageData) => {
    updatePreviewItem(setPreviewShirtImages, index, imageData.image);

    const previewCanvasSize = 300;
    const maxSize = previewCanvasSize * 0.8;

    let initialScale = 1;
    if (imageData.width > maxSize || imageData.height > maxSize) {
      initialScale = Math.min(maxSize / imageData.width, maxSize / imageData.height);
    }

    updatePreviewItem(setPreviewShirtScales, index, initialScale);
    updatePreviewItem(setPreviewShirtPositions, index, {
      x: (previewCanvasSize - imageData.width * initialScale) / 2,
      y: (previewCanvasSize - imageData.height * initialScale) / 2
    });

    if (designImage) {
      updatePreviewItem(setPreviewDesignPositions, index, scalePositionForPreview(designPosition));
      updatePreviewItem(setPreviewDesignScales, index, designScale * 0.5);
    }
  };

  const handlePreviewBackShirtLoad = (index, imageData) => {
    updatePreviewItem(setPreviewBackShirtImages, index, imageData.image);

    const previewCanvasSize = 300;
    const maxSize = previewCanvasSize * 0.8;

    let initialScale = 1;
    if (imageData.width > maxSize || imageData.height > maxSize) {
      initialScale = Math.min(maxSize / imageData.width, maxSize / imageData.height);
    }

    updatePreviewItem(setPreviewBackShirtScales, index, initialScale);
    updatePreviewItem(setPreviewBackShirtPositions, index, {
      x: (previewCanvasSize - imageData.width * initialScale) / 2,
      y: (previewCanvasSize - imageData.height * initialScale) / 2
    });

    if (backDesignImage) {
      updatePreviewItem(setPreviewBackDesignPositions, index, scalePositionForPreview(backDesignPosition));
      updatePreviewItem(setPreviewBackDesignScales, index, backDesignScale * 0.5);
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

  const handleExportPreview = (ref, filename) => {
    if (!ref.current) return;

    const canvas = ref.current.exportCanvas(grayscaleDesign);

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
      setBackDesignImage(null);
      setBackDesignPosition({ x: 0, y: 0 });
      setBackDesignScale(1);
      setGrayscaleDesign(false);
      setSelectedLayer(null);

      setPreviewShirtImages(Array(NUM_PREVIEWS).fill(null));
      setPreviewShirtPositions(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
      setPreviewShirtScales(Array(NUM_PREVIEWS).fill(1));
      setPreviewDesignPositions(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
      setPreviewDesignScales(Array(NUM_PREVIEWS).fill(1));

      setPreviewBackShirtImages(Array(NUM_PREVIEWS).fill(null));
      setPreviewBackShirtPositions(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
      setPreviewBackShirtScales(Array(NUM_PREVIEWS).fill(1));
      setPreviewBackDesignPositions(Array(NUM_PREVIEWS).fill({ x: 0, y: 0 }));
      setPreviewBackDesignScales(Array(NUM_PREVIEWS).fill(1));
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

        {/* Export Settings Bar */}
        <div className="mb-6">
          <ExportPanel
            canvasRef={canvasRef}
            previewCanvasRefs={previewCanvasRefs}
            previewBackCanvasRefs={previewBackCanvasRefs}
            backgroundImage={backgroundImage}
            shirtImage={shirtImage}
            designImage={designImage}
            grayscaleDesign={grayscaleDesign}
            onGrayscaleChange={setGrayscaleDesign}
            disabled={!backgroundImage || !designImage}
            backgroundColor={backgroundColor}
            onBackgroundColorChange={setBackgroundColor}
            backgroundOpacity={backgroundOpacity}
            onBackgroundOpacityChange={setBackgroundOpacity}
            hasImages={!!(backgroundImage || designImage || backDesignImage)}
            onClearAll={handleClearAll}
          />
        </div>

        {/* Main Content */}
        <div className="space-y-6">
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
              onImageLoad={handleDesignLoad}
              label="2. Front Design"
              acceptedFormats={{
                'image/png': ['.png']
              }}
              imageType="design"
            />
            <ImageUploader
              onImageLoad={handleBackDesignLoad}
              label="3. Back Design"
              acceptedFormats={{
                'image/png': ['.png']
              }}
              imageType="design"
            />
          </div>

          {/* Main Preview */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-white text-black text-xs font-bold rounded-full uppercase tracking-wider">
                Background
              </span>
              <h3 className="text-xl font-semibold text-white">
                Drag to Position
              </h3>
              <div className="flex-1 h-px bg-gray-600" />
            </div>
            <div style={{ maxWidth: '300px' }}>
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
                designImage={null}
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
            </div>
            {(backgroundImage || designImage) && (
              <p className="text-sm text-gray-400 mt-2" style={{ maxWidth: '300px' }}>
                Click an image to select it. Drag to move, or drag corner handles to resize. Press Delete or right-click to remove.
              </p>
            )}
          </div>

          {/* Front Variations Section */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-orange-600 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                Front
              </span>
              <h3 className="text-xl font-semibold text-orange-400">
                Front Variations
              </h3>
              <div className="flex-1 h-px bg-orange-800" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {Array.from({ length: NUM_PREVIEWS }, (_, i) => (
                <div key={i} className="space-y-3">
                  <PreviewCanvas
                    ref={previewCanvasRefs[i]}
                    onImageLoad={(imageData) => handlePreviewShirtLoad(i, imageData)}
                    backgroundColor={backgroundColor}
                    backgroundImage={backgroundImage}
                    backgroundPosition={scalePositionForPreview(backgroundPosition)}
                    backgroundScale={backgroundScale * 0.5}
                    backgroundOpacity={backgroundOpacity}
                    shirtImage={previewShirtImages[i]}
                    shirtPosition={previewShirtPositions[i]}
                    shirtScale={previewShirtScales[i]}
                    onShirtPositionChange={(val) => updatePreviewItem(setPreviewShirtPositions, i, val)}
                    onShirtScaleChange={(val) => updatePreviewItem(setPreviewShirtScales, i, val)}
                    designImage={designImage}
                    designPosition={previewDesignPositions[i]}
                    designScale={previewDesignScales[i]}
                    onDesignPositionChange={(val) => updatePreviewItem(setPreviewDesignPositions, i, val)}
                    onDesignScaleChange={(val) => updatePreviewItem(setPreviewDesignScales, i, val)}
                    grayscaleDesign={grayscaleDesign}
                    canvasWidth={300}
                    canvasHeight={300}
                    label={`Front ${i + 1}`}
                  />

                  {previewShirtImages[i] && (
                    <button
                      onClick={() => handleExportPreview(previewCanvasRefs[i], `front-variation-${i + 1}`)}
                      className="w-full px-3 py-2 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transition-colors shadow-lg text-sm"
                    >
                      Export Front {i + 1}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Back Variations Section */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                Back
              </span>
              <h3 className="text-xl font-semibold text-blue-400">
                Back Variations
              </h3>
              <div className="flex-1 h-px bg-blue-900" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {Array.from({ length: NUM_PREVIEWS }, (_, i) => (
                <div key={i} className="space-y-3">
                  <PreviewCanvas
                    ref={previewBackCanvasRefs[i]}
                    onImageLoad={(imageData) => handlePreviewBackShirtLoad(i, imageData)}
                    backgroundColor={backgroundColor}
                    backgroundImage={backgroundImage}
                    backgroundPosition={scalePositionForPreview(backgroundPosition)}
                    backgroundScale={backgroundScale * 0.5}
                    backgroundOpacity={backgroundOpacity}
                    shirtImage={previewBackShirtImages[i]}
                    shirtPosition={previewBackShirtPositions[i]}
                    shirtScale={previewBackShirtScales[i]}
                    onShirtPositionChange={(val) => updatePreviewItem(setPreviewBackShirtPositions, i, val)}
                    onShirtScaleChange={(val) => updatePreviewItem(setPreviewBackShirtScales, i, val)}
                    designImage={backDesignImage}
                    designPosition={previewBackDesignPositions[i]}
                    designScale={previewBackDesignScales[i]}
                    onDesignPositionChange={(val) => updatePreviewItem(setPreviewBackDesignPositions, i, val)}
                    onDesignScaleChange={(val) => updatePreviewItem(setPreviewBackDesignScales, i, val)}
                    grayscaleDesign={grayscaleDesign}
                    canvasWidth={300}
                    canvasHeight={300}
                    label={`Back ${i + 1}`}
                  />

                  {previewBackShirtImages[i] && (
                    <button
                      onClick={() => handleExportPreview(previewBackCanvasRefs[i], `back-variation-${i + 1}`)}
                      className="w-full px-3 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg text-sm"
                    >
                      Export Back {i + 1}
                    </button>
                  )}
                </div>
              ))}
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
