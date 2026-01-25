import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { useDropzone } from 'react-dropzone';

const PreviewCanvas = forwardRef(({
  backgroundColor,
  backgroundImage,
  backgroundPosition,
  backgroundScale,
  backgroundOpacity,
  shirtImage,
  shirtPosition,
  shirtScale,
  onShirtPositionChange,
  onShirtScaleChange,
  designImage,
  designPosition,
  designScale,
  onDesignPositionChange,
  onDesignScaleChange,
  grayscaleDesign,
  canvasWidth = 300,
  canvasHeight = 300,
  onImageLoad,
  label = 'Preview'
}, ref) => {
  const canvasRef = useRef(null);

  // Interactivity state (for both shirt and design layers)
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeCorner, setResizeCorner] = useState(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialScale, setInitialScale] = useState(1);
  const [initialDistance, setInitialDistance] = useState(0);
  const [anchorPoint, setAnchorPoint] = useState({ x: 0, y: 0 });
  const [selectedLayer, setSelectedLayer] = useState(null); // 'shirt' or 'design'
  const [showControls, setShowControls] = useState(false);

  const HANDLE_SIZE = 8;

  // Expose canvas ref and export method to parent
  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
    exportCanvas: (useGrayscale = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      // Export at 10x resolution for high quality (300x300 -> 3000x3000)
      const exportScale = 10;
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

  // Helper functions for layer interactivity
  const isInsideLayer = (x, y, layer) => {
    if (layer === 'shirt' && !shirtImage) return false;
    if (layer === 'design' && !designImage) return false;

    const position = layer === 'shirt' ? shirtPosition : designPosition;
    const scale = layer === 'shirt' ? shirtScale : designScale;
    const image = layer === 'shirt' ? shirtImage : designImage;

    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;

    return (
      x >= position.x &&
      x <= position.x + scaledWidth &&
      y >= position.y &&
      y <= position.y + scaledHeight
    );
  };

  const getCornerAtPosition = (x, y, layer) => {
    if (layer === 'shirt' && !shirtImage) return null;
    if (layer === 'design' && !designImage) return null;

    const position = layer === 'shirt' ? shirtPosition : designPosition;
    const scale = layer === 'shirt' ? shirtScale : designScale;
    const image = layer === 'shirt' ? shirtImage : designImage;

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

  // Draw images on canvas with design interactivity
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Set canvas size
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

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
  }, [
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
    canvasWidth,
    canvasHeight,
    showControls,
    selectedLayer
  ]);

  // Mouse event handlers for shirt and design interactivity
  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check design layer first (top layer)
    if (designImage && onDesignPositionChange && onDesignScaleChange) {
      const corner = getCornerAtPosition(x, y, 'design');
      if (corner && selectedLayer === 'design') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(designScale);

        // Calculate anchor point (the opposite corner that should stay fixed)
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

      if (isInsideLayer(x, y, 'design')) {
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
    if (shirtImage && onShirtPositionChange && onShirtScaleChange) {
      const corner = getCornerAtPosition(x, y, 'shirt');
      if (corner && selectedLayer === 'shirt') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(shirtScale);

        // Calculate anchor point (the opposite corner that should stay fixed)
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

      if (isInsideLayer(x, y, 'shirt')) {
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

    // Clicked outside all layers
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
      // Calculate current distance from anchor point to mouse/touch position
      const currentDistance = Math.sqrt(Math.pow(x - anchorPoint.x, 2) + Math.pow(y - anchorPoint.y, 2));

      // Calculate scale based on distance ratio
      const scaleMultiplier = currentDistance / initialDistance;

      const newScale = Math.max(0.01, Math.min(3, initialScale * scaleMultiplier));

      const currentImage = selectedLayer === 'shirt' ? shirtImage : designImage;
      const onScaleChange = selectedLayer === 'shirt' ? onShirtScaleChange : onDesignScaleChange;
      const onPositionChange = selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;

      if (onScaleChange && onPositionChange) {
        onScaleChange(newScale);

        const newWidth = currentImage.width * newScale;
        const newHeight = currentImage.height * newScale;

        let newX, newY;

        // Calculate new position based on fixed anchor point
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
      }
    } else if (isDragging && selectedLayer) {
      const onPositionChange = selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;
      if (onPositionChange) {
        onPositionChange({
          x: x - dragStart.x,
          y: y - dragStart.y
        });
      }
    } else {
      // Update cursor
      let cursorSet = false;

      // Check design layer
      if (designImage && selectedLayer === 'design') {
        const corner = getCornerAtPosition(x, y, 'design');
        if (corner) {
          canvas.style.cursor = corner === 'top-left' || corner === 'bottom-right' ? 'nwse-resize' : 'nesw-resize';
          cursorSet = true;
        }
      }

      if (!cursorSet && designImage && isInsideLayer(x, y, 'design')) {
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

      if (!cursorSet && shirtImage && isInsideLayer(x, y, 'shirt')) {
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

    // Check design layer first (top layer)
    if (designImage && onDesignPositionChange && onDesignScaleChange) {
      const corner = getCornerAtPosition(x, y, 'design');
      if (corner && selectedLayer === 'design') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(designScale);

        // Calculate anchor point (the opposite corner that should stay fixed)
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

      if (isInsideLayer(x, y, 'design')) {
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
    if (shirtImage && onShirtPositionChange && onShirtScaleChange) {
      const corner = getCornerAtPosition(x, y, 'shirt');
      if (corner && selectedLayer === 'shirt') {
        setIsResizing(true);
        setResizeCorner(corner);
        setDragStart({ x, y });
        setInitialScale(shirtScale);

        // Calculate anchor point (the opposite corner that should stay fixed)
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

      if (isInsideLayer(x, y, 'shirt')) {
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
      // Calculate current distance from anchor point to mouse/touch position
      const currentDistance = Math.sqrt(Math.pow(x - anchorPoint.x, 2) + Math.pow(y - anchorPoint.y, 2));

      // Calculate scale based on distance ratio
      const scaleMultiplier = currentDistance / initialDistance;

      const newScale = Math.max(0.01, Math.min(3, initialScale * scaleMultiplier));

      const currentImage = selectedLayer === 'shirt' ? shirtImage : designImage;
      const onScaleChange = selectedLayer === 'shirt' ? onShirtScaleChange : onDesignScaleChange;
      const onPositionChange = selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;

      if (onScaleChange && onPositionChange) {
        onScaleChange(newScale);

        const newWidth = currentImage.width * newScale;
        const newHeight = currentImage.height * newScale;

        let newX, newY;

        // Calculate new position based on fixed anchor point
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
      }
    } else if (isDragging && selectedLayer) {
      const onPositionChange = selectedLayer === 'shirt' ? onShirtPositionChange : onDesignPositionChange;
      if (onPositionChange) {
        onPositionChange({
          x: x - dragStart.x,
          y: y - dragStart.y
        });
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeCorner(null);
  };

  // Show controls initially when images are loaded
  useEffect(() => {
    if (designImage) {
      setSelectedLayer('design');
      setShowControls(true);
    } else if (shirtImage) {
      setSelectedLayer('shirt');
      setShowControls(true);
    }
  }, [designImage, shirtImage]);

  // Setup dropzone for garment upload
  const onDrop = (acceptedFiles) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          if (onImageLoad) {
            onImageLoad({
              image: img,
              file,
              width: img.width,
              height: img.height
            });
          }
        };
        img.src = e.target.result;
      };

      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/png': ['.png']
    },
    multiple: false,
    disabled: !!shirtImage // Disable dropzone once garment is loaded
  });

  return (
    <div>
      <h4 className="text-sm font-semibold text-white mb-2">{label}</h4>
      <div
        {...getRootProps()}
        className={`relative flex justify-center items-center bg-white p-2 rounded-lg border-2 ${
          shirtImage
            ? 'border-orange-500'
            : isDragActive
            ? 'border-orange-500 bg-orange-50'
            : 'border-dashed border-orange-500'
        } ${!shirtImage ? 'cursor-pointer hover:bg-orange-50' : ''} transition-colors`}
      >
        <input {...getInputProps()} />

        {!shirtImage && (
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-4 pointer-events-none">
            <svg
              className="mx-auto h-8 w-8 text-orange-500 mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="text-xs text-gray-600 font-medium">
              {isDragActive ? 'Drop garment here' : 'Drop garment (PNG)'}
            </p>
          </div>
        )}

        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={`border-2 border-black ${!shirtImage ? 'opacity-30' : ''}`}
          style={{
            width: canvasWidth,
            height: canvasHeight,
            maxWidth: '100%',
            display: 'block',
            touchAction: 'none'
          }}
        />
      </div>
    </div>
  );
});

PreviewCanvas.displayName = 'PreviewCanvas';

export default PreviewCanvas;
