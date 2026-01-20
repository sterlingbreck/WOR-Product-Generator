# Product Image Creator

A web application for creating professional product images by layering multiple images together with an intuitive drag-and-drop interface, featuring a sleek black, white, and orange design.

## Features

- **Three-Layer Image System**: Layer background, shirt/object, and design images
- **Interactive Canvas**: Click to select layers, drag to reposition, drag corner handles to resize
- **Layer Management**: Right-click context menu or keyboard delete to remove individual layers
- **Background Controls**: Adjustable background color and image opacity
- **Grayscale Conversion**: Live preview of design in grayscale
- **Export Options**: Choose between PNG (with transparency) or JPG (smaller size)
- **Image Compression**: Automatic compression for files larger than 2MB
- **Client-Side Processing**: All image processing happens in your browser - images never leave your device
- **Modern UI**: Black, white, and orange color scheme with responsive design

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

1. Clone the repository:
```bash
git clone https://github.com/sterlingbreck/product-image-maker.git
cd product-image-maker
```

2. Install dependencies:
```bash
npm install
```

### Running the Application

**Start the development server:**
```bash
npm run dev
```

The application will start on `http://localhost:5173` (or the next available port if 5173 is in use).

**Stop the development server:**

Press `Ctrl + C` in the terminal where the server is running.

Alternatively, you can kill the process from another terminal:
```bash
pkill -f vite
```

**To run again after stopping:**

Simply navigate to the project directory and run:
```bash
cd /path/to/product-image-maker
npm run dev
```

### Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

**Preview the production build:**
```bash
npm run preview
```

## How to Use

1. **Upload Background Image**: Drag and drop or click to select a JPG or PNG background image
2. **Upload Shirt/Object**: Drag and drop or click to select a PNG image with transparency
3. **Upload Design**: Drag and drop or click to select a PNG design with transparency
4. **Select & Position**: Click an image to select it, then drag to move or drag corner handles to resize
5. **Delete Layers**: Press Delete key or right-click on an image to remove it
6. **Adjust Settings**:
   - Change canvas background color
   - Adjust background image opacity (0-100%)
   - Toggle grayscale for design layer
7. **Export**: Choose format (PNG/JPG) and click "Export Image" to download

## Features Detail

### Supported Formats

- **Background Image**: JPG or PNG
- **Shirt/Object Image**: PNG (transparency supported)
- **Design Image**: PNG (transparency supported)
- **Output Formats**: PNG (preserves transparency) or JPG (smaller file size)

### Image Processing

- Canvas size: 1200x1200px
- Images automatically scaled and centered on upload
- Automatic compression for files larger than 2MB
- Client-side processing ensures privacy and instant results

### Controls

- **Click to Select**: Select any layer by clicking on it
- **Drag to Move**: Drag selected layer to reposition
- **Drag Corners**: Drag corner handles to resize
- **Delete Key**: Remove selected layer
- **Right-Click Menu**: Context menu with delete option
- **Background Color Picker**: Set canvas background color with color picker or hex input
- **Opacity Control**: Adjust background image opacity with percentage input
- **Grayscale Toggle**: Convert design to grayscale with live preview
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
│   ├── ImageCanvas.jsx       # Interactive canvas with layer management
│   ├── ImageControls.jsx     # Position and scale controls
│   └── ExportPanel.jsx       # Export settings and download
├── App.jsx                   # Main application component
└── index.css                 # Tailwind CSS imports
```

## License

This project is created for WOR use.
