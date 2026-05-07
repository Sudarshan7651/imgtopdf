import { Layout, Image as ImageIcon, RotateCw, Maximize } from 'lucide-react';

export default function OptionsMenu({ options, onOptionsChange }) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <Layout className="w-5 h-5 mr-2 text-purple-600" />
        Conversion Options
      </h3>
      
      <div className="space-y-4">
        {/* Layout Mode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Layout Mode
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onOptionsChange({ ...options, layoutMode: 'single' })}
              className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                options.layoutMode === 'single'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-600 hover:border-purple-300'
              }`}
            >
              <ImageIcon className="w-5 h-5 mx-auto mb-1" />
              Single per Page
            </button>
            <button
              onClick={() => onOptionsChange({ ...options, layoutMode: 'grid' })}
              className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                options.layoutMode === 'grid'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-600 hover:border-purple-300'
              }`}
            >
              <Layout className="w-5 h-5 mx-auto mb-1" />
              Grid Layout
            </button>
          </div>
        </div>

        {/* Grid Size (only shown when grid mode is selected) */}
        {options.layoutMode === 'grid' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Grid Size
            </label>
            <select
              value={options.gridSize}
              onChange={(e) => onOptionsChange({ ...options, gridSize: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="2x2">2 x 2 (4 images per page)</option>
              <option value="3x3">3 x 3 (9 images per page)</option>
              <option value="4x4">4 x 4 (16 images per page)</option>
            </select>
          </div>
        )}

        {/* Page Orientation */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Page Orientation
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onOptionsChange({ ...options, orientation: 'portrait' })}
              className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                options.orientation === 'portrait'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-600 hover:border-purple-300'
              }`}
            >
              Portrait
            </button>
            <button
              onClick={() => onOptionsChange({ ...options, orientation: 'landscape' })}
              className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                options.orientation === 'landscape'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-600 hover:border-purple-300'
              }`}
            >
              Landscape
            </button>
          </div>
        </div>

        {/* Page Size */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Page Size
          </label>
          <select
            value={options.pageSize}
            onChange={(e) => onOptionsChange({ ...options, pageSize: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="a4">A4</option>
            <option value="letter">Letter</option>
            <option value="legal">Legal</option>
          </select>
        </div>

        {/* Image Fit */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image Fit
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onOptionsChange({ ...options, imageFit: 'fit' })}
              className={`p-3 rounded-lg border-2 text-xs font-medium transition-colors ${
                options.imageFit === 'fit'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-600 hover:border-purple-300'
              }`}
            >
              <Maximize className="w-4 h-4 mx-auto mb-1" />
              Fit
            </button>
            <button
              onClick={() => onOptionsChange({ ...options, imageFit: 'stretch' })}
              className={`p-3 rounded-lg border-2 text-xs font-medium transition-colors ${
                options.imageFit === 'stretch'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-600 hover:border-purple-300'
              }`}
            >
              <RotateCw className="w-4 h-4 mx-auto mb-1" />
              Stretch
            </button>
            <button
              onClick={() => onOptionsChange({ ...options, imageFit: 'original' })}
              className={`p-3 rounded-lg border-2 text-xs font-medium transition-colors ${
                options.imageFit === 'original'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-600 hover:border-purple-300'
              }`}
            >
              <ImageIcon className="w-4 h-4 mx-auto mb-1" />
              Original
            </button>
          </div>
        </div>

        {/* Margins */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Margins
          </label>
          <select
            value={options.margins}
            onChange={(e) => onOptionsChange({ ...options, margins: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="none">None</option>
            <option value="small">Small (10mm)</option>
            <option value="medium">Medium (20mm)</option>
            <option value="large">Large (30mm)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
