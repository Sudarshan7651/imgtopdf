import { useState } from 'react';
import { Upload, X, Download, Loader2, Image as ImageIcon } from 'lucide-react';

export default function ImageCompressor() {
  const [files, setFiles] = useState([]);
  const [targetSize, setTargetSize] = useState(100);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [maxHeight, setMaxHeight] = useState(1080);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressedFiles, setCompressedFiles] = useState([]);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-purple-500', 'bg-purple-50');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-purple-500', 'bg-purple-50');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-purple-500', 'bg-purple-50');
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    const validFiles = droppedFiles.filter(file => 
      file.type === 'image/jpeg' || 
      file.type === 'image/jpg' || 
      file.type === 'image/png' ||
      file.type === 'image/webp'
    );
    
    if (validFiles.length > 0) {
      setFiles([...files, ...validFiles]);
      setCompressedFiles([]);
    }
  };

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(file => 
      file.type === 'image/jpeg' || 
      file.type === 'image/jpg' || 
      file.type === 'image/png' ||
      file.type === 'image/webp'
    );
    
    if (validFiles.length > 0) {
      setFiles([...files, ...validFiles]);
      setCompressedFiles([]);
    }
  };

  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    setCompressedFiles(compressedFiles.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const compressImage = (file, targetSizeKB, maxWidth, maxHeight) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const targetSizeBytes = targetSizeKB * 1024;
          let quality = 0.92;
          let minQuality = 0.1;
          let maxQuality = 1.0;
          let bestBlob = null;
          let bestDimensions = { width: img.width, height: img.height };
          let iteration = 0;
          const maxIterations = 10;

          const tryCompress = (currentQuality, currentWidth, currentHeight) => {
            return new Promise((resolve) => {
              const canvas = document.createElement('canvas');
              canvas.width = currentWidth;
              canvas.height = currentHeight;
              const ctx = canvas.getContext('2d');
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(img, 0, 0, currentWidth, currentHeight);
              
              canvas.toBlob(
                (blob) => {
                  resolve(blob);
                },
                file.type,
                currentQuality
              );
            });
          };

          const compressRecursive = async () => {
            if (iteration >= maxIterations) {
              if (bestBlob) {
                resolve({
                  originalFile: file,
                  compressedBlob: bestBlob,
                  originalSize: file.size,
                  compressedSize: bestBlob.size,
                  reduction: ((1 - bestBlob.size / file.size) * 100).toFixed(1),
                  url: URL.createObjectURL(bestBlob),
                  originalDimensions: { width: img.width, height: img.height },
                  newDimensions: bestDimensions,
                  targetSize: targetSizeBytes,
                  achievedTarget: bestBlob.size <= targetSizeBytes,
                });
              } else {
                reject(new Error('Compression failed'));
              }
              return;
            }

            iteration++;

            // First, try to reduce dimensions if needed
            let currentWidth = img.width;
            let currentHeight = img.height;
            
            // Reduce dimensions if they exceed max dimensions
            if (currentWidth > maxWidth || currentHeight > maxHeight) {
              const aspectRatio = currentWidth / currentHeight;
              if (currentWidth > maxWidth) {
                currentWidth = maxWidth;
                currentHeight = Math.round(maxWidth / aspectRatio);
              }
              if (currentHeight > maxHeight) {
                currentHeight = maxHeight;
                currentWidth = Math.round(maxHeight * aspectRatio);
              }
            }

            // Further reduce dimensions if file is still too large
            const sizeRatio = file.size / targetSizeBytes;
            if (sizeRatio > 4) {
              currentWidth = Math.round(currentWidth / 2);
              currentHeight = Math.round(currentHeight / 2);
            } else if (sizeRatio > 2) {
              currentWidth = Math.round(currentWidth * 0.7);
              currentHeight = Math.round(currentHeight * 0.7);
            }

            const blob = await tryCompress(quality, currentWidth, currentHeight);

            if (blob.size <= targetSizeBytes) {
              bestBlob = blob;
              bestDimensions = { width: currentWidth, height: currentHeight };
              // Try to increase quality while maintaining size
              minQuality = quality;
              quality = Math.min((quality + maxQuality) / 2, 1.0);
            } else {
              // Too large, reduce quality
              if (!bestBlob || blob.size < bestBlob.size) {
                bestBlob = blob;
                bestDimensions = { width: currentWidth, height: currentHeight };
              }
              maxQuality = quality;
              quality = (quality + minQuality) / 2;
              
              // If quality is too low, try reducing dimensions
              if (quality < 0.3 && iteration < maxIterations - 2) {
                currentWidth = Math.round(currentWidth * 0.8);
                currentHeight = Math.round(currentHeight * 0.8);
              }
            }

            compressRecursive();
          };

          compressRecursive();
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleCompress = async () => {
    if (files.length === 0) return;

    setIsCompressing(true);
    setCompressedFiles([]);

    try {
      const results = await Promise.all(
        files.map(file => compressImage(file, targetSize, maxWidth, maxHeight))
      );
      setCompressedFiles(results);
    } catch (error) {
      console.error('Error compressing images:', error);
      alert('Error compressing images. Please try again.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDownload = (compressedFile) => {
    const a = document.createElement('a');
    a.href = compressedFile.url;
    a.download = `compressed-${compressedFile.originalFile.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAll = () => {
    compressedFiles.forEach(file => handleDownload(file));
  };

  const totalOriginalSize = files.reduce((acc, file) => acc + file.size, 0);
  const totalCompressedSize = compressedFiles.reduce((acc, file) => acc + file.compressedSize, 0);
  const totalReduction = totalOriginalSize > 0 
    ? ((1 - totalCompressedSize / totalOriginalSize) * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <ImageIcon className="w-12 h-12 text-purple-600 mr-3" />
          <h2 className="text-4xl font-bold text-gray-800">Free Image Compressor</h2>
        </div>
        <p className="text-gray-600 text-lg">Compress JPG, PNG, and WebP images online. Reduce file size while maintaining quality.</p>
      </div>

      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target File Size (KB)
          </label>
          <input
            type="number"
            min="10"
            max="10000"
            value={targetSize}
            onChange={(e) => setTargetSize(parseInt(e.target.value))}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="100"
          />
          <p className="text-xs text-gray-500 mt-1">
            The compressor will adjust quality and dimensions to achieve this target size
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Width (px)
            </label>
            <input
              type="number"
              min="100"
              max="10000"
              value={maxWidth}
              onChange={(e) => setMaxWidth(parseInt(e.target.value))}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="1920"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Height (px)
            </label>
            <input
              type="number"
              min="100"
              max="10000"
              value={maxHeight}
              onChange={(e) => setMaxHeight(parseInt(e.target.value))}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="1080"
            />
          </div>
          <p className="col-span-2 text-xs text-gray-500">
            Maximum dimensions to maintain image quality (aspect ratio preserved)
          </p>
        </div>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 transition-colors mb-6"
        >
          <input
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileInput}
            className="hidden"
            id="compressor-file-input"
          />
          <label htmlFor="compressor-file-input" className="cursor-pointer">
            <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 mb-2">Drag and drop images here</p>
            <p className="text-gray-400 text-sm">or click to browse</p>
            <p className="text-gray-400 text-xs mt-2">Supports JPG, PNG, WebP</p>
          </label>
        </div>

        {files.length > 0 && (
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-gray-600">{files.length} file{files.length !== 1 ? 's' : ''} selected</p>
              <p className="text-sm text-gray-400">
                Total: {formatFileSize(totalOriginalSize)}
              </p>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between bg-gray-50 rounded-lg p-3"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-700 truncate max-w-xs">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveFile(index)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleCompress}
          disabled={files.length === 0 || isCompressing}
          className={`w-full px-8 py-4 rounded-lg font-semibold text-white flex items-center justify-center transition-all ${
            files.length === 0 || isCompressing
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-700 hover:shadow-lg'
          }`}
        >
          {isCompressing ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Compressing...
            </>
          ) : (
            <>
              <ImageIcon className="w-5 h-5 mr-2" />
              Compress Images
            </>
          )}
        </button>
      </div>

      {compressedFiles.length > 0 && (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Compression Results</h3>
            <div className="text-right">
              <p className="text-sm text-gray-600">
                Target: {targetSize}KB
              </p>
              <p className="text-sm text-gray-600">
                {formatFileSize(totalOriginalSize)} → {formatFileSize(totalCompressedSize)}
              </p>
              <p className="text-sm font-semibold text-green-600">
                {totalReduction}% reduction
              </p>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto mb-4">
            {compressedFiles.map((file, index) => (
              <div
                key={index}
                className={`flex items-center justify-between rounded-lg p-3 border ${
                  file.achievedTarget
                    ? 'bg-green-50 border-green-200'
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={file.url}
                    alt={file.originalFile.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-700 truncate max-w-xs">
                      {file.originalFile.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.originalSize)} → {formatFileSize(file.compressedSize)}
                      <span className="text-green-600 font-semibold ml-2">
                        ({file.reduction}%)
                      </span>
                    </p>
                    <p className="text-xs text-gray-500">
                      Target: {targetSize}KB | Actual: {(file.compressedSize / 1024).toFixed(1)}KB
                      {file.achievedTarget ? (
                        <span className="text-green-600 font-semibold ml-2">✓ Achieved</span>
                      ) : (
                        <span className="text-yellow-600 font-semibold ml-2">⚠ Closest possible</span>
                      )}
                    </p>
                    {file.originalDimensions && file.newDimensions && (
                      <p className="text-xs text-gray-400">
                        {file.originalDimensions.width}×{file.originalDimensions.height}px → {file.newDimensions.width}×{file.newDimensions.height}px
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(file)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </button>
              </div>
            ))}
          </div>

          {compressedFiles.length > 1 && (
            <button
              onClick={handleDownloadAll}
              className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center"
            >
              <Download className="w-5 h-5 mr-2" />
              Download All
            </button>
          )}
        </div>
      )}
    </div>
  );
}
