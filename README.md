# Product Image Creator

A web application for creating product images by layering a background with front and back designs, generating 16 variation previews ready for export.

## How to Use

### 1. Upload Images

Use the three upload slots at the top:

- **1. Background Image** — JPG or PNG. This is the base layer (e.g. a product photo). Drag to reposition in the Background preview canvas.
- **2. Front Design** — PNG with transparency. Applied to all 8 Front Variations.
- **3. Back Design** — PNG with transparency. Applied to all 8 Back Variations.

### 2. Position the Background

The **Drag to Position** canvas shows the background image at preview size. Click to select it and drag to reposition, or drag corner handles to resize. Press Delete or right-click to remove a layer.

### 3. Upload Product Images into Variations

Each of the 16 variation slots (8 Front, 8 Back) accepts its own product PNG upload. Drag a product image into any slot to populate it — the front or back design will automatically overlay on top.

### 4. Adjust Export Settings

The **Export Settings** bar at the top controls:

- **BG Color** — Canvas background color (color picker or hex input)
- **BG Opacity** — Background image opacity 0–100% (shown when a background image is loaded)
- **Format** — PNG (preserves transparency) or JPG (smaller file size)
- **Grayscale design** — Renders the design layer in grayscale across all canvases
- **Quality** — JPG quality slider (shown when JPG is selected)

### 5. Export

- **Export Main Image** — Downloads the Background canvas at full resolution (5× upscaled)
- **Export All Images** — Downloads all populated canvases: main, all Front Variations, and all Back Variations
- **Export Front N / Export Back N** — Individual export buttons appear below each variation slot once a product image is loaded
- **Clear All** — Resets all images and settings

## Tech Stack

- **React** — Component-based UI
- **Vite** — Build tool and dev server
- **Tailwind CSS** — Utility-first styling
- **HTML5 Canvas API** — Image compositing and export
- **react-dropzone** — Drag-and-drop file uploads
- **browser-image-compression** — Client-side compression for large exports

## Getting Started

### Prerequisites

- Node.js 20.19+ or 21.x

### Installation

```bash
git clone https://github.com/sterlingbreck/product-image-maker.git
cd product-image-maker
npm install
```

### Running the Application

```bash
npm run dev
```

Opens at `http://localhost:5173`. Stop with `Ctrl + C`.

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── ImageUploader.jsx   # Drag-and-drop upload component
│   ├── ImageCanvas.jsx     # Interactive background positioning canvas
│   ├── PreviewCanvas.jsx   # Read-only variation preview canvas
│   └── ExportPanel.jsx     # Export settings bar
├── App.jsx                 # Main state and layout
└── index.css               # Tailwind CSS imports
```

## Privacy

All image processing happens in your browser. Images are never uploaded to any server and never leave your device.

## License

Created for WOR use.
