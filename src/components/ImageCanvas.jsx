import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';

const ImageCanvas = forwardRef(({
  backgroundColor,
  backgroundImage,
  backgroundPosition,
  backgroundScale,
  backgroundOpacity,
  shirtImage,
  shirtPosition,
  shirtScale,
  designImage,
  designPosition,
  designScale,
  grayscaleDesign,
  onBackgroundPositionChange,
  onBackgroundScaleChange,
  onShirtPositionChange,
  onShirtScaleChange,
  onDesignPositionChange,
  onDesignScaleChange,
  selectedLayer: selectedLayerProp,
  onSelectedLayerChange,
  onDeleteLayer
}, ref) => {
  const canvasRef = useRef(null);

  // Expose canvas ref and export method to parent
  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
    exportCanvas: (useGrayscale = false) => {
      // Create a temporary canvas for export without controls
      const canvas = canvasRef.current;
      if (!canvas) return null;

      // Export at 5x resolution for high quality (600x600 -> 3000x3000)
      const exportScale = 5;
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = canvas.width * exportScale;
      exportCanvas.height = canvas.height * exportScale;
      const ctx = exportCanvas.getContext('2d');

      // Draw background color
      ctx.fillStyle = backgroundColor || '#ffffff';
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      // Draw background image with opacity (scaled up for export)
      if (backgroundImage) {
        ctx.globalAlpha = backgroundOpacity;
        const scaledWidth = backgroundImage.width * backgroundScale * exportScale;
        const scaledHeight = backgroundImage.height * backgroundScale * exportScale;

        // Apply grayscale if enabled
        if (useGrayscale) {
          // Create a temporary canvas to apply grayscale filter
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = scaledWidth;
          tempCanvas.height = scaledHeight;
          const tempCtx = tempCanvas.getContext('2d');

          tempCtx.drawImage(backgroundImage, 0, 0, scaledWidth, scaledHeight);

          // Get image data and apply grayscale
          const imageData = tempCtx.getImageData(0, 0, scaledWidth, scaledHeight);
          const data = imageData.data;

          for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            data[i] = gray;     // Red
            data[i + 1] = gray; // Green
            data[i + 2] = gray; // Blue
          }

          tempCtx.putImageData(imageData, 0, 0);
          ctx.drawImage(tempCanvas, backgroundPosition.x * exportScale, backgroundPosition.y * exportScale);
        } else {
          ctx.drawImage(
            backgroundImage,
            backgroundPosition.x * exportScale,
            backgroundPosition.y * exportScale,
            scaledWidth,
            scaledHeight
          );
        }
        ctx.globalAlpha = 1.0;
      }

      // Draw shirt image (scaled up for export)
      if (shirtImage) {
        const scaledWidth = shirtImage.width * shirtScale * exportScale;
        const scaledHeight = shirtImage.height * shirtScale * exportScale;
        ctx.drawImage(
          shirtImage,
          shirtPosition.x * exportScale,
          shirtPosition.y * exportScale,
          scaledWidth,
          scaledHeight
        );
      }

      // Draw design image (scaled up for export)
      if (designImage) {
        const scaledWidth = designImage.width * designScale * exportScale;
        const scaledHeight = designImage.height * designScale * exportScale;

        if (useGrayscale) {
          // Create a temporary canvas to apply grayscale filter
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = scaledWidth;
          tempCanvas.height = scaledHeight;
          const tempCtx = tempCanvas.getContext('2d');

          // Draw the design image
          tempCtx.drawImage(designImage, 0, 0, scaledWidth, scaledHeight);

          // Get image data and apply grayscale
          const imageData = tempCtx.getImageData(0, 0, scaledWidth, scaledHeight);
          const data = imageData.data;

          for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            data[i] = gray;     // Red
            data[i + 1] = gray; // Green
            data[i + 2] = gray; // Blue
            // data[i + 3] is alpha, keep it unchanged
          }

          tempCtx.putImageData(imageData, 0, 0);

          // Draw the grayscale image to the export canvas
          ctx.drawImage(tempCanvas, designPosition.x * exportScale, designPosition.y * exportScale);
        } else {
          // Draw design normally
          ctx.drawImage(
            designImage,
            designPosition.x * exportScale,
            designPosition.y * exportScale,
            scaledWidth,
            scaledHeight
          );
        }
      }

      return exportCanvas;
    }
  }));

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeCorner, setResizeCorner] = useState(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialScale, setInitialScale] = useState(1);
  const [initialDistance, setInitialDistance] = useState(0);
  const [anchorPoint, setAnchorPoint] = useState({ x: 0, y: 0 });
  const [selectedLayer, setSelectedLayer] = useState(selectedLayerProp || null); // 'background', 'shirt', or 'design'
  const [showControls, setShowControls] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);

  const HANDLE_SIZE = 10;
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 600;

  // Helper to convert design image to grayscale for display
  const getGrayscaleImage = (image, scale) => {
    const tempCanvas = document.createElement('canvas');
    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;
    tempCanvas.width = scaledWidth;
    tempCanvas.height = scaledHeight;
    const tempCtx = tempCanvas.getContext('2d');

    tempCtx.drawImage(image, 0, 0, scaledWidth, scaledHeight);

    const imageData = tempCtx.getImageData(0, 0, scaledWidth, scaledHeight);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
    }

    tempCtx.putImageData(imageData, 0, 0);
    return tempCanvas;
  };

  // Draw images on canvas with selection box and handles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Set canvas size
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background color
    ctx.fillStyle = backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw background image with opacity
    if (backgroundImage) {
      const scaledWidth = backgroundImage.width * backgroundScale;
      const scaledHeight = backgroundImage.height * backgroundScale;

      ctx.globalAlpha = backgroundOpacity;

      // Apply grayscale if enabled
      if (grayscaleDesign) {
        const grayscaleCanvas = getGrayscaleImage(backgroundImage, backgroundScale);
        ctx.drawImage(grayscaleCanvas, backgroundPosition.x, backgroundPosition.y);
      } else {
        ctx.drawImage(
          backgroundImage,
          backgroundPosition.x,
          backgroundPosition.y,
          scaledWidth,
          scaledHeight
        );
      }

      ctx.globalAlpha = 1.0;

      // Draw selection box and handles when background is selected
      if (showControls && selectedLayer === 'background') {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(
          backgroundPosition.x,
          backgroundPosition.y,
          scaledWidth,
          scaledHeight
        );
        ctx.setLineDash([]);

        // Draw corner handles
        const corners = [
          { x: backgroundPosition.x, y: backgroundPosition.y },
          { x: backgroundPosition.x + scaledWidth, y: backgroundPosition.y },
          { x: backgroundPosition.x, y: backgroundPosition.y + scaledHeight },
          { x: backgroundPosition.x + scaledWidth, y: backgroundPosition.y + scaledHeight },
        ];

        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;

        corners.forEach((corner) => {
          ctx.fillRect(
            corner.x - HANDLE_SIZE / 2,
            corner.y - HANDLE_SIZE / 2,
            HANDLE_SIZE,
            HANDLE_SIZE
          );
          ctx.strokeRect(
            corner.x - HANDLE_SIZE / 2,
            corner.y - HANDLE_SIZE / 2,
            HANDLE_SIZE,
            HANDLE_SIZE
          );
        });
      }
    }

    // Draw shirt image
    if (shirtImage) {
      const scaledWidth = shirtImage.width * shirtScale;
      const scaledHeight = shirtImage.height * shirtScale;

      ctx.drawImage(
        shirtImage,
        shirtPosition.x,
        shirtPosition.y,
        scaledWidth,
        scaledHeight
      );

      // Draw selection box and handles when shirt is selected
      if (showControls && selectedLayer === 'shirt') {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(
          shirtPosition.x,
          shirtPosition.y,
          scaledWidth,
          scaledHeight
        );
        ctx.setLineDash([]);

        // Draw corner handles
        const corners = [
          { x: shirtPosition.x, y: shirtPosition.y },
          { x: shirtPosition.x + scaledWidth, y: shirtPosition.y },
          { x: shirtPosition.x, y: shirtPosition.y + scaledHeight },
          { x: shirtPosition.x + scaledWidth, y: shirtPosition.y + scaledHeight },
        ];

        ctx.fillStyle = '#3b82f6';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;

        corners.forEach((corner) => {
          ctx.fillRect(
            corner.x - HANDLE_SIZE / 2,
            corner.y - HANDLE_SIZE / 2,
            HANDLE_SIZE,
            HANDLE_SIZE
          );
          ctx.strokeRect(
            corner.x - HANDLE_SIZE / 2,
            corner.y - HANDLE_SIZE / 2,
            HANDLE_SIZE,
            HANDLE_SIZE
          );
        });
      }
    }

    // Draw design image
    if (designImage) {
      const scaledWidth = designImage.width * designScale;
      const scaledHeight = designImage.height * designScale;

      // Apply grayscale if enabled
      if (grayscaleDesign) {
        const grayscaleCanvas = getGrayscaleImage(designImage, designScale);
        ctx.drawImage(grayscaleCanvas, designPosition.x, designPosition.y);
      } else {
        ctx.drawImage(
          designImage,
          designPosition.x,
          designPosition.y,
          scaledWidth,
          scaledHeight
        );
      }

      // Draw selection box and handles when design is selected
      if (showControls && selectedLayer === 'design') {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(
          designPosition.x,
          designPosition.y,
          scaledWidth,
          scaledHeight
        );
        ctx.setLineDash([]);

        // Draw corner handles
        const corners = [
          { x: designPosition.x, y: designPosition.y },
          { x: designPosition.x + scaledWidth, y: designPosition.y },
          { x: designPosition.x, y: designPosition.y + scaledHeight },
          { x: designPosition.x + scaledWidth, y: designPosition.y + scaledHeight },
        ];

        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;

        corners.forEach((corner) => {
          ctx.fillRect(
            corner.x - HANDLE_SIZE / 2,
            corner.y - HANDLE_SIZE / 2,
            HANDLE_SIZE,
            HANDLE_SIZE
          );
          ctx.strokeRect(
            corner.x - HANDLE_SIZE / 2,
            corner.y - HANDLE_SIZE / 2,
            HANDLE_SIZE,
            HANDLE_SIZE
          );
        });
      }
    }
  }, [backgroundColor, backgroundImage, backgroundPosition, backgroundScale, backgroundOpacity, shirtImage, shirtPosition, shirtScale, designImage, designPosition, designScale, grayscaleDesign, showControls, selectedLayer]);

  const getCornerAtPosition = (x, y, layer) => {
    if (layer === 'background' && !backgroundImage) return null;
    if (layer === 'shirt' && !shirtImage) return null;
    if (layer === 'design' && !designImage) return null;

    const position = layer === 'background' ? backgroundPosition : layer === 'shirt' ? shirtPosition : designPosition;
    const scale = layer === 'background' ? backgroundScale : layer === 'shirt' ? shirtScale : designScale;
    const image = layer === 'background' ? backgroundImage : layer === 'shirt' ? shirtImage : designImage;

    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;

    const corners = [
      { name: 'top-left', x: position.x, y: position.y },
      { name: 'top-right', x: position.x + scaledWidth, y: position.y },
      { name: 'bottom-left', x: position.x, y: position.y + scaledHeight },
      { name: 'bottom-right', x: position.x + scaledWidth, y: position.y + scaledHeight },
    ];

    for (const corner of corners) {
      const distance = Math.sqrt(
        Math.pow(x - corner.x, 2) + Math.pow(y - corner.y, 2)
      );
      if (distance <= HANDLE_SIZE) {
        return corner.name;
      }
    }

    return null;
  };

  const isInsideImage = (x, y, layer) => {
    if (layer === 'background' && !backgroundImage) return false;
    if (layer === 'shirt' && !shirtImage) return false;
    if (layer === 'design' && !designImage) return false;

    const position = layer === 'background' ? backgroundPosition : layer === 'shirt' ? shirtPosition : designPosition;
    const scale = layer === 'background' ? backgroundScale : layer === 'shirt' ? shirtScale : designScale;
    const image = layer === 'background' ? backgroundImage : layer === 'shirt' ? shirtImage : designImage;

    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;

    return (
      x >= position.x &&
      x <= position.x + scaledWidth &&
      y >= position.y &&
      y <= position.y + scaledHeight
    );
  };

  // Sync selected layer with parent
  useEffect(() => {
    if (onSelectedLayerChange) {
      onSelectedLayerChange(selectedLayer);
    }
  }, [selectedLayer, onSelectedLayerChange]);

  // Handle keyboard delete
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedLayer && onDeleteLayer) {
          e.preventDefault();
          onDeleteLayer(selectedLayer);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayer, onDeleteLayer]);

  // Close context menu when clicking anywhere
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleMouseDown = (e) => {
    // Close context menu on any mouse down
    setContextMenu(null);

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check design layer first (top layer)
    if (designImage) {
      const corner = getCornerAtPosition(x, y, 'design');
      if (corner && selectedLayer === 'design') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(designScale);

        // Calculate anchor point (opposite corner that stays fixed)
        const scaledWidth = designImage.width * designScale;
        const scaledHeight = designImage.height * designScale;
        let anchorX, anchorY, cornerX, cornerY;
        if (corner === 'top-left') {
          cornerX = designPosition.x;
          cornerY = designPosition.y;
          anchorX = designPosition.x + scaledWidth;
          anchorY = designPosition.y + scaledHeight;
        } else if (corner === 'top-right') {
          cornerX = designPosition.x + scaledWidth;
          cornerY = designPosition.y;
          anchorX = designPosition.x;
          anchorY = designPosition.y + scaledHeight;
        } else if (corner === 'bottom-left') {
          cornerX = designPosition.x;
          cornerY = designPosition.y + scaledHeight;
          anchorX = designPosition.x + scaledWidth;
          anchorY = designPosition.y;
        } else { // bottom-right
          cornerX = designPosition.x + scaledWidth;
          cornerY = designPosition.y + scaledHeight;
          anchorX = designPosition.x;
          anchorY = designPosition.y;
        }
        setAnchorPoint({ x: anchorX, y: anchorY });

        // Calculate initial distance from the actual corner position (not click position) to anchor
        // This ensures consistent scaling regardless of where exactly the user clicks within the handle
        const initialDist = Math.sqrt(Math.pow(cornerX - anchorX, 2) + Math.pow(cornerY - anchorY, 2));
        setInitialDistance(initialDist);
        return;
      }

      if (isInsideImage(x, y, 'design')) {
        setSelectedLayer('design');
        setIsDragging(true);
        setDragStart({
          x: x - designPosition.x,
          y: y - designPosition.y
        });
        setShowControls(true);
        return;
      }
    }

    // Check shirt layer
    if (shirtImage) {
      const corner = getCornerAtPosition(x, y, 'shirt');
      if (corner && selectedLayer === 'shirt') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(shirtScale);

        // Calculate anchor point (opposite corner that stays fixed)
        const scaledWidth = shirtImage.width * shirtScale;
        const scaledHeight = shirtImage.height * shirtScale;
        let anchorX, anchorY, cornerX, cornerY;
        if (corner === 'top-left') {
          cornerX = shirtPosition.x;
          cornerY = shirtPosition.y;
          anchorX = shirtPosition.x + scaledWidth;
          anchorY = shirtPosition.y + scaledHeight;
        } else if (corner === 'top-right') {
          cornerX = shirtPosition.x + scaledWidth;
          cornerY = shirtPosition.y;
          anchorX = shirtPosition.x;
          anchorY = shirtPosition.y + scaledHeight;
        } else if (corner === 'bottom-left') {
          cornerX = shirtPosition.x;
          cornerY = shirtPosition.y + scaledHeight;
          anchorX = shirtPosition.x + scaledWidth;
          anchorY = shirtPosition.y;
        } else { // bottom-right
          cornerX = shirtPosition.x + scaledWidth;
          cornerY = shirtPosition.y + scaledHeight;
          anchorX = shirtPosition.x;
          anchorY = shirtPosition.y;
        }
        setAnchorPoint({ x: anchorX, y: anchorY });

        // Calculate initial distance from the actual corner position (not click position) to anchor
        // This ensures consistent scaling regardless of where exactly the user clicks within the handle
        const initialDist = Math.sqrt(Math.pow(cornerX - anchorX, 2) + Math.pow(cornerY - anchorY, 2));
        setInitialDistance(initialDist);
        return;
      }

      if (isInsideImage(x, y, 'shirt')) {
        setSelectedLayer('shirt');
        setIsDragging(true);
        setDragStart({
          x: x - shirtPosition.x,
          y: y - shirtPosition.y
        });
        setShowControls(true);
        return;
      }
    }

    // Check background layer
    if (backgroundImage) {
      const corner = getCornerAtPosition(x, y, 'background');
      if (corner && selectedLayer === 'background') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(backgroundScale);

        // Calculate anchor point (opposite corner that stays fixed)
        const scaledWidth = backgroundImage.width * backgroundScale;
        const scaledHeight = backgroundImage.height * backgroundScale;
        let anchorX, anchorY, cornerX, cornerY;
        if (corner === 'top-left') {
          cornerX = backgroundPosition.x;
          cornerY = backgroundPosition.y;
          anchorX = backgroundPosition.x + scaledWidth;
          anchorY = backgroundPosition.y + scaledHeight;
        } else if (corner === 'top-right') {
          cornerX = backgroundPosition.x + scaledWidth;
          cornerY = backgroundPosition.y;
          anchorX = backgroundPosition.x;
          anchorY = backgroundPosition.y + scaledHeight;
        } else if (corner === 'bottom-left') {
          cornerX = backgroundPosition.x;
          cornerY = backgroundPosition.y + scaledHeight;
          anchorX = backgroundPosition.x + scaledWidth;
          anchorY = backgroundPosition.y;
        } else { // bottom-right
          cornerX = backgroundPosition.x + scaledWidth;
          cornerY = backgroundPosition.y + scaledHeight;
          anchorX = backgroundPosition.x;
          anchorY = backgroundPosition.y;
        }
        setAnchorPoint({ x: anchorX, y: anchorY });

        // Calculate initial distance from the actual corner position (not click position) to anchor
        // This ensures consistent scaling regardless of where exactly the user clicks within the handle
        const initialDist = Math.sqrt(Math.pow(cornerX - anchorX, 2) + Math.pow(cornerY - anchorY, 2));
        setInitialDistance(initialDist);
        return;
      }

      if (isInsideImage(x, y, 'background')) {
        setSelectedLayer('background');
        setIsDragging(true);
        setDragStart({
          x: x - backgroundPosition.x,
          y: y - backgroundPosition.y
        });
        setShowControls(true);
        return;
      }
    }

    // Clicked outside any layer
    setShowControls(false);
    setSelectedLayer(null);
  };

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (isResizing && resizeCorner && selectedLayer) {
      // Calculate current distance from anchor point to mouse position
      const currentDistance = Math.sqrt(Math.pow(x - anchorPoint.x, 2) + Math.pow(y - anchorPoint.y, 2));

      // Calculate scale based on distance ratio
      const scaleMultiplier = currentDistance / initialDistance;

      const currentImage = selectedLayer === 'background' ? backgroundImage : selectedLayer === 'shirt' ? shirtImage : designImage;
      const onScaleChange = selectedLayer === 'background' ? onBackgroundScaleChange : selectedLayer === 'shirt' ? onShirtScaleChange : onDesignScaleChange;
      const onPositionChange = selectedLayer === 'background' ? onBackgroundPositionChange : selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;

      const newScale = Math.max(0.01, Math.min(3, initialScale * scaleMultiplier));
      onScaleChange(newScale);

      // Calculate new position based on anchor point
      const newWidth = currentImage.width * newScale;
      const newHeight = currentImage.height * newScale;

      let newX, newY;

      if (resizeCorner === 'top-left') {
        newX = anchorPoint.x - newWidth;
        newY = anchorPoint.y - newHeight;
      } else if (resizeCorner === 'top-right') {
        newX = anchorPoint.x;
        newY = anchorPoint.y - newHeight;
      } else if (resizeCorner === 'bottom-left') {
        newX = anchorPoint.x - newWidth;
        newY = anchorPoint.y;
      } else { // bottom-right
        newX = anchorPoint.x;
        newY = anchorPoint.y;
      }

      onPositionChange({ x: newX, y: newY });
    } else if (isDragging && selectedLayer) {
      const onPositionChange = selectedLayer === 'background' ? onBackgroundPositionChange : selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;
      onPositionChange({
        x: x - dragStart.x,
        y: y - dragStart.y
      });
    } else {
      // Update cursor
      let cursorSet = false;

      // Check design layer first
      if (designImage && selectedLayer === 'design') {
        const corner = getCornerAtPosition(x, y, 'design');
        if (corner) {
          canvas.style.cursor = corner === 'top-left' || corner === 'bottom-right' ? 'nwse-resize' : 'nesw-resize';
          cursorSet = true;
        }
      }

      if (!cursorSet && designImage && isInsideImage(x, y, 'design')) {
        canvas.style.cursor = 'move';
        cursorSet = true;
      }

      // Check shirt layer
      if (!cursorSet && shirtImage && selectedLayer === 'shirt') {
        const corner = getCornerAtPosition(x, y, 'shirt');
        if (corner) {
          canvas.style.cursor = corner === 'top-left' || corner === 'bottom-right' ? 'nwse-resize' : 'nesw-resize';
          cursorSet = true;
        }
      }

      if (!cursorSet && shirtImage && isInsideImage(x, y, 'shirt')) {
        canvas.style.cursor = 'move';
        cursorSet = true;
      }

      // Check background layer
      if (!cursorSet && backgroundImage && selectedLayer === 'background') {
        const corner = getCornerAtPosition(x, y, 'background');
        if (corner) {
          canvas.style.cursor = corner === 'top-left' || corner === 'bottom-right' ? 'nwse-resize' : 'nesw-resize';
          cursorSet = true;
        }
      }

      if (!cursorSet && backgroundImage && isInsideImage(x, y, 'background')) {
        canvas.style.cursor = 'move';
        cursorSet = true;
      }

      if (!cursorSet) {
        canvas.style.cursor = 'default';
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeCorner(null);
  };

  const handleTouchStart = (e) => {
    e.preventDefault();

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;

    // Check design layer first
    if (designImage) {
      const corner = getCornerAtPosition(x, y, 'design');
      if (corner && selectedLayer === 'design') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(designScale);

        // Calculate anchor point (opposite corner that stays fixed)
        const scaledWidth = designImage.width * designScale;
        const scaledHeight = designImage.height * designScale;
        let anchorX, anchorY, cornerX, cornerY;
        if (corner === 'top-left') {
          cornerX = designPosition.x;
          cornerY = designPosition.y;
          anchorX = designPosition.x + scaledWidth;
          anchorY = designPosition.y + scaledHeight;
        } else if (corner === 'top-right') {
          cornerX = designPosition.x + scaledWidth;
          cornerY = designPosition.y;
          anchorX = designPosition.x;
          anchorY = designPosition.y + scaledHeight;
        } else if (corner === 'bottom-left') {
          cornerX = designPosition.x;
          cornerY = designPosition.y + scaledHeight;
          anchorX = designPosition.x + scaledWidth;
          anchorY = designPosition.y;
        } else { // bottom-right
          cornerX = designPosition.x + scaledWidth;
          cornerY = designPosition.y + scaledHeight;
          anchorX = designPosition.x;
          anchorY = designPosition.y;
        }
        setAnchorPoint({ x: anchorX, y: anchorY });

        // Calculate initial distance from the actual corner position (not click position) to anchor
        // This ensures consistent scaling regardless of where exactly the user clicks within the handle
        const initialDist = Math.sqrt(Math.pow(cornerX - anchorX, 2) + Math.pow(cornerY - anchorY, 2));
        setInitialDistance(initialDist);
        return;
      }

      if (isInsideImage(x, y, 'design')) {
        setSelectedLayer('design');
        setIsDragging(true);
        setDragStart({
          x: x - designPosition.x,
          y: y - designPosition.y
        });
        setShowControls(true);
        return;
      }
    }

    // Check shirt layer
    if (shirtImage) {
      const corner = getCornerAtPosition(x, y, 'shirt');
      if (corner && selectedLayer === 'shirt') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(shirtScale);

        // Calculate anchor point (opposite corner that stays fixed)
        const scaledWidth = shirtImage.width * shirtScale;
        const scaledHeight = shirtImage.height * shirtScale;
        let anchorX, anchorY, cornerX, cornerY;
        if (corner === 'top-left') {
          cornerX = shirtPosition.x;
          cornerY = shirtPosition.y;
          anchorX = shirtPosition.x + scaledWidth;
          anchorY = shirtPosition.y + scaledHeight;
        } else if (corner === 'top-right') {
          cornerX = shirtPosition.x + scaledWidth;
          cornerY = shirtPosition.y;
          anchorX = shirtPosition.x;
          anchorY = shirtPosition.y + scaledHeight;
        } else if (corner === 'bottom-left') {
          cornerX = shirtPosition.x;
          cornerY = shirtPosition.y + scaledHeight;
          anchorX = shirtPosition.x + scaledWidth;
          anchorY = shirtPosition.y;
        } else { // bottom-right
          cornerX = shirtPosition.x + scaledWidth;
          cornerY = shirtPosition.y + scaledHeight;
          anchorX = shirtPosition.x;
          anchorY = shirtPosition.y;
        }
        setAnchorPoint({ x: anchorX, y: anchorY });

        // Calculate initial distance from the actual corner position (not click position) to anchor
        // This ensures consistent scaling regardless of where exactly the user clicks within the handle
        const initialDist = Math.sqrt(Math.pow(cornerX - anchorX, 2) + Math.pow(cornerY - anchorY, 2));
        setInitialDistance(initialDist);
        return;
      }

      if (isInsideImage(x, y, 'shirt')) {
        setSelectedLayer('shirt');
        setIsDragging(true);
        setDragStart({
          x: x - shirtPosition.x,
          y: y - shirtPosition.y
        });
        setShowControls(true);
        return;
      }
    }

    // Check background layer
    if (backgroundImage) {
      const corner = getCornerAtPosition(x, y, 'background');
      if (corner && selectedLayer === 'background') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(backgroundScale);

        // Calculate anchor point (opposite corner that stays fixed)
        const scaledWidth = backgroundImage.width * backgroundScale;
        const scaledHeight = backgroundImage.height * backgroundScale;
        let anchorX, anchorY, cornerX, cornerY;
        if (corner === 'top-left') {
          cornerX = backgroundPosition.x;
          cornerY = backgroundPosition.y;
          anchorX = backgroundPosition.x + scaledWidth;
          anchorY = backgroundPosition.y + scaledHeight;
        } else if (corner === 'top-right') {
          cornerX = backgroundPosition.x + scaledWidth;
          cornerY = backgroundPosition.y;
          anchorX = backgroundPosition.x;
          anchorY = backgroundPosition.y + scaledHeight;
        } else if (corner === 'bottom-left') {
          cornerX = backgroundPosition.x;
          cornerY = backgroundPosition.y + scaledHeight;
          anchorX = backgroundPosition.x + scaledWidth;
          anchorY = backgroundPosition.y;
        } else { // bottom-right
          cornerX = backgroundPosition.x + scaledWidth;
          cornerY = backgroundPosition.y + scaledHeight;
          anchorX = backgroundPosition.x;
          anchorY = backgroundPosition.y;
        }
        setAnchorPoint({ x: anchorX, y: anchorY });

        // Calculate initial distance from the actual corner position (not click position) to anchor
        // This ensures consistent scaling regardless of where exactly the user clicks within the handle
        const initialDist = Math.sqrt(Math.pow(cornerX - anchorX, 2) + Math.pow(cornerY - anchorY, 2));
        setInitialDistance(initialDist);
        return;
      }

      if (isInsideImage(x, y, 'background')) {
        setSelectedLayer('background');
        setIsDragging(true);
        setDragStart({
          x: x - backgroundPosition.x,
          y: y - backgroundPosition.y
        });
        setShowControls(true);
        return;
      }
    }

    setShowControls(false);
    setSelectedLayer(null);
  };

  const handleTouchMove = (e) => {
    if (!isDragging && !isResizing) return;
    e.preventDefault();

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;

    if (isResizing && resizeCorner && selectedLayer) {
      // Calculate current distance from anchor point to touch position
      const currentDistance = Math.sqrt(Math.pow(x - anchorPoint.x, 2) + Math.pow(y - anchorPoint.y, 2));

      // Calculate scale based on distance ratio
      const scaleMultiplier = currentDistance / initialDistance;

      const currentImage = selectedLayer === 'background' ? backgroundImage : selectedLayer === 'shirt' ? shirtImage : designImage;
      const onScaleChange = selectedLayer === 'background' ? onBackgroundScaleChange : selectedLayer === 'shirt' ? onShirtScaleChange : onDesignScaleChange;
      const onPositionChange = selectedLayer === 'background' ? onBackgroundPositionChange : selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;

      const newScale = Math.max(0.01, Math.min(3, initialScale * scaleMultiplier));
      onScaleChange(newScale);

      // Calculate new position based on anchor point
      const newWidth = currentImage.width * newScale;
      const newHeight = currentImage.height * newScale;

      let newX, newY;

      if (resizeCorner === 'top-left') {
        newX = anchorPoint.x - newWidth;
        newY = anchorPoint.y - newHeight;
      } else if (resizeCorner === 'top-right') {
        newX = anchorPoint.x;
        newY = anchorPoint.y - newHeight;
      } else if (resizeCorner === 'bottom-left') {
        newX = anchorPoint.x - newWidth;
        newY = anchorPoint.y;
      } else { // bottom-right
        newX = anchorPoint.x;
        newY = anchorPoint.y;
      }

      onPositionChange({ x: newX, y: newY });
    } else if (isDragging && selectedLayer) {
      const onPositionChange = selectedLayer === 'background' ? onBackgroundPositionChange : selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;
      onPositionChange({
        x: x - dragStart.x,
        y: y - dragStart.y
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeCorner(null);
  };

  const handleContextMenu = (e) => {
    e.preventDefault();

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check which layer was right-clicked (top to bottom)
    let clickedLayer = null;

    if (designImage && isInsideImage(x, y, 'design')) {
      clickedLayer = 'design';
    } else if (shirtImage && isInsideImage(x, y, 'shirt')) {
      clickedLayer = 'shirt';
    } else if (backgroundImage && isInsideImage(x, y, 'background')) {
      clickedLayer = 'background';
    }

    if (clickedLayer) {
      setSelectedLayer(clickedLayer);
      setShowControls(true);
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        layer: clickedLayer
      });
    }
  };

  const handleDeleteFromContextMenu = (e) => {
    e.stopPropagation();
    if (contextMenu && onDeleteLayer) {
      onDeleteLayer(contextMenu.layer);
      setContextMenu(null);
    }
  };

  // Show controls initially when images are loaded
  useEffect(() => {
    if (designImage) {
      setSelectedLayer('design');
      setShowControls(true);
    } else if (shirtImage) {
      setSelectedLayer('shirt');
      setShowControls(true);
    } else if (backgroundImage) {
      setSelectedLayer('background');
      setShowControls(true);
    }
  }, [backgroundImage, shirtImage, designImage]);

  const getLayerName = (layer) => {
    if (layer === 'background') return 'Background Image';
    if (layer === 'shirt') return 'Shirt/Object';
    if (layer === 'design') return 'Design';
    return '';
  };

  return (
    <div className="flex justify-center items-center bg-white p-4 rounded-lg border-2 border-orange-500 relative">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onContextMenu={handleContextMenu}
        className="max-w-full border-2 border-black shadow-lg"
        style={{ touchAction: 'none' }}
      />

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed bg-white border-2 border-orange-500 rounded-lg shadow-xl py-1 z-50"
          style={{
            left: `${contextMenu.x}px`,
            top: `${contextMenu.y}px`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-2 text-xs font-semibold text-gray-600 border-b border-gray-200">
            {getLayerName(contextMenu.layer)}
          </div>
          <button
            onClick={handleDeleteFromContextMenu}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-orange-50 transition-colors flex items-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete Layer
          </button>
        </div>
      )}
    </div>
  );
});

ImageCanvas.displayName = 'ImageCanvas';

export default ImageCanvas;
