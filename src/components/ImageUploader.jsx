import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function ImageUploader({ onImageLoad, label, acceptedFormats, imageType }) {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        onImageLoad({
          image: img,
          file: file,
          width: img.width,
          height: img.height
        });
      };
      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  }, [onImageLoad]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFormats,
    maxFiles: 1,
    multiple: false
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        isDragActive
          ? 'border-orange-500 bg-orange-50'
          : 'border-orange-500 hover:border-orange-600 bg-white'
      }`}
    >
      <input {...getInputProps()} />
      <div className="space-y-2">
        <svg
          className="mx-auto h-12 w-12 text-orange-500"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="text-sm text-black">
          <span className="font-semibold">{label}</span>
        </div>
        <p className="text-xs text-gray-700">
          {isDragActive ? 'Drop the image here' : 'Drag and drop or click to select'}
        </p>
        <p className="text-xs text-gray-600">
          {imageType === 'background' ? 'JPG or PNG' : 'PNG with transparency'}
        </p>
      </div>
    </div>
  );
}
