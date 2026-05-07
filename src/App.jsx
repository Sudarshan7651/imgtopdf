import { useState } from 'react';
import { FileText, Download, Loader2 } from 'lucide-react';
import Navbar from './components/Navbar';
import DropZone from './components/DropZone';
import OptionsMenu from './components/OptionsMenu';
import ImageCompressor from './components/ImageCompressor';
import { jsPDF } from 'jspdf';

function App() {
  const [currentTool, setCurrentTool] = useState('jpg-to-pdf');
  const [files, setFiles] = useState([]);
  const [options, setOptions] = useState({
    layoutMode: 'single',
    gridSize: '2x2',
    orientation: 'portrait',
    pageSize: 'a4',
    imageFit: 'original',
    margins: 'small',
  });
  const [isConverting, setIsConverting] = useState(false);
  const [conversionSuccess, setConversionSuccess] = useState(false);
  const [pdfBlob, setPdfBlob] = useState(null);

  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const getPageSize = () => {
    const sizes = {
      a4: { width: 210, height: 297 },
      letter: { width: 216, height: 279 },
      legal: { width: 216, height: 356 },
    };
    return sizes[options.pageSize];
  };

  const getMargin = () => {
    const margins = {
      none: 0,
      small: 10,
      medium: 20,
      large: 30,
    };
    return margins[options.margins];
  };

  const loadImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const generatePDF = async () => {
    if (files.length === 0) return;

    setIsConverting(true);
    setConversionSuccess(false);
    setPdfBlob(null);

    try {
      const pageSize = getPageSize();
      const margin = getMargin();
      const isPortrait = options.orientation === 'portrait';
      
      const pdf = new jsPDF({
        orientation: options.orientation,
        unit: 'mm',
        format: options.pageSize,
      });

      const pageWidth = isPortrait ? pageSize.width : pageSize.height;
      const pageHeight = isPortrait ? pageSize.height : pageSize.width;
      const usableWidth = pageWidth - (2 * margin);
      const usableHeight = pageHeight - (2 * margin);

      if (options.layoutMode === 'single') {
        for (let i = 0; i < files.length; i++) {
          if (i > 0) pdf.addPage();
          
          const img = await loadImage(files[i]);
          let imgWidth, imgHeight, x, y;

          if (options.imageFit === 'fit') {
            const scale = Math.min(
              usableWidth / img.width * (img.width / img.width * 0.264583),
              usableHeight / img.height * (img.height / img.height * 0.264583)
            );
            imgWidth = img.width * scale * 0.264583;
            imgHeight = img.height * scale * 0.264583;
            x = margin + (usableWidth - imgWidth) / 2;
            y = margin + (usableHeight - imgHeight) / 2;
          } else if (options.imageFit === 'stretch') {
            imgWidth = usableWidth;
            imgHeight = usableHeight;
            x = margin;
            y = margin;
          } else {
            imgWidth = img.width * 0.264583;
            imgHeight = img.height * 0.264583;
            x = margin + (usableWidth - imgWidth) / 2;
            y = margin + (usableHeight - imgHeight) / 2;
          }

          pdf.addImage(img.src, 'JPEG', x, y, imgWidth, imgHeight);
        }
      } else {
        const [cols, rows] = options.gridSize.split('x').map(Number);
        const cellWidth = usableWidth / cols;
        const cellHeight = usableHeight / rows;
        let imagesPerPage = cols * rows;
        let imageIndex = 0;

        while (imageIndex < files.length) {
          if (imageIndex > 0) pdf.addPage();

          for (let row = 0; row < rows && imageIndex < files.length; row++) {
            for (let col = 0; col < cols && imageIndex < files.length; col++) {
              const img = await loadImage(files[imageIndex]);
              let imgWidth, imgHeight, x, y;

              const cellX = margin + (col * cellWidth);
              const cellY = margin + (row * cellHeight);

              if (options.imageFit === 'fit') {
                const scale = Math.min(
                  cellWidth / (img.width * 0.264583),
                  cellHeight / (img.height * 0.264583)
                );
                imgWidth = img.width * 0.264583 * scale;
                imgHeight = img.height * 0.264583 * scale;
                x = cellX + (cellWidth - imgWidth) / 2;
                y = cellY + (cellHeight - imgHeight) / 2;
              } else if (options.imageFit === 'stretch') {
                imgWidth = cellWidth;
                imgHeight = cellHeight;
                x = cellX;
                y = cellY;
              } else {
                imgWidth = Math.min(img.width * 0.264583, cellWidth);
                imgHeight = Math.min(img.height * 0.264583, cellHeight);
                x = cellX + (cellWidth - imgWidth) / 2;
                y = cellY + (cellHeight - imgHeight) / 2;
              }

              pdf.addImage(img.src, 'JPEG', x, y, imgWidth, imgHeight);
              imageIndex++;
            }
          }
        }
      }

      // Save PDF and get blob for manual download
      pdf.save('converted-images.pdf');
      const pdfOutput = pdf.output('blob');
      setPdfBlob(pdfOutput);
      setConversionSuccess(true);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsConverting(false);
    }
  };

  const handleManualDownload = () => {
    if (pdfBlob) {
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'converted-images.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <Navbar currentTool={currentTool} setCurrentTool={setCurrentTool} />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {currentTool === 'jpg-to-pdf' ? (
          <>
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                <FileText className="w-12 h-12 text-purple-600 mr-3" />
                <h1 className="text-4xl font-bold text-gray-800">Free JPG to PDF Converter Online</h1>
              </div>
              <p className="text-gray-600 text-lg">Convert JPEG images to PDF documents instantly. Best free image to PDF converter with drag and drop support. No registration required.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <DropZone files={files} onFilesChange={setFiles} onRemove={handleRemoveFile} />
              </div>
              
              <div>
                <OptionsMenu options={options} onOptionsChange={setOptions} />
              </div>
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={generatePDF}
                disabled={files.length === 0 || isConverting}
                className={`px-8 py-4 rounded-lg font-semibold text-white flex items-center justify-center mx-auto transition-all ${
                  files.length === 0 || isConverting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-purple-600 hover:bg-purple-700 hover:shadow-lg'
                }`}
              >
                {isConverting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5 mr-2" />
                    Convert to PDF
                  </>
                )}
              </button>

              {conversionSuccess && (
                <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4 max-w-md mx-auto">
                  <div className="flex items-center justify-center mb-3">
                    <svg className="w-8 h-8 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <p className="text-green-700 font-semibold">PDF Generated Successfully!</p>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Your PDF has been generated. If it didn't download automatically, tap the button below.
                  </p>
                  <button
                    onClick={handleManualDownload}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center mx-auto"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download PDF
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <ImageCompressor />
        )}
      </div>
    </div>
  );
}

export default App;
