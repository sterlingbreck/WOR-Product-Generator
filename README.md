# WOR Product Image Creator

A web application for creating product images by layering two images together with drag-and-drop functionality, positioning controls, and compression options.

## Features

- **Drag & Drop Upload**: Upload background and overlay images easily
- **Interactive Positioning**: Drag the overlay image directly on the canvas to position it
- **Fine-Tuned Controls**: Use sliders to adjust X/Y position and scale
- **Image Compression**: Choose output format (PNG/JPG) and quality settings
- **Client-Side Processing**: All image processing happens in your browser - images never leave your device
- **Mobile Support**: Touch-enabled for mobile devices

## Tech Stack

- **React** - Component-based UI framework
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **HTML5 Canvas API** - Native image manipulation
- **react-dropzone** - Drag-and-drop file uploads
- **browser-image-compression** - Client-side image compression

## Getting Started

### Prerequisites

- Node.js (version 20.19+ or 21.x)
- npm or yarn

### Installation

1. Clone or navigate to the project directory:
```bash
cd WOR-Product-Image-Creator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

## How to Use

1. **Upload Background Image**: Drag and drop or click to select a JPG or PNG background image
2. **Upload Overlay Image**: Drag and drop or click to select a PNG overlay image (with transparency)
3. **Position Overlay**: Drag the overlay directly on the canvas to reposition it
4. **Fine-Tune**: Use the position and scale sliders for precise adjustments
5. **Export Settings**: Choose your output format (PNG with transparency or JPG for smaller size)
6. **Adjust Quality**: For JPG exports, adjust the quality slider
7. **Export**: Click "Export Image" to download your final composed image

## Features Detail

### Supported Formats

- **Background Image**: JPG or PNG
- **Overlay Image**: PNG (transparency supported)
- **Output Formats**: PNG (preserves transparency) or JPG (smaller file size)

### Image Processing

- Maximum canvas width: 1200px (images are scaled proportionally)
- Automatic compression for files larger than 2MB
- Client-side processing ensures privacy and instant results

### Controls

- **X/Y Position Sliders**: Move the overlay horizontally and vertically
- **Scale Slider**: Resize the overlay from 10% to 200%
- **Reset Button**: Reset overlay to center position with 100% scale
- **Clear All**: Remove all images and start over

## Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers with touch support

## Privacy

All image processing happens entirely in your browser using the HTML5 Canvas API. Your images are never uploaded to any server and never leave your device.

## Project Structure

```
src/
├── components/
│   ├── ImageUploader.jsx    # Drag-and-drop upload component
│   ├── ImageCanvas.jsx       # Canvas with drag positioning
│   ├── ImageControls.jsx     # Position and scale sliders
│   └── ExportPanel.jsx       # Export settings and download
├── App.jsx                   # Main application component
└── index.css                 # Tailwind CSS imports
```

## License

This project is created for WOR use.
