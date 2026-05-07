import { useState } from 'react';
import { FileText, Image as ImageIcon, Menu, X } from 'lucide-react';

export default function Navbar({ currentTool, setCurrentTool }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const tools = [
    { id: 'jpg-to-pdf', label: 'JPG to PDF', icon: FileText },
    { id: 'image-compressor', label: 'Image Compressor', icon: ImageIcon },
  ];

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <FileText className="w-8 h-8 text-purple-600" />
            <span className="text-xl font-bold text-gray-800">Free PDF Tools</span>
          </div>

          <div className="hidden md:flex space-x-4">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  onClick={() => setCurrentTool(tool.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentTool === tool.id
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6 text-gray-600" />
            ) : (
              <Menu className="w-6 h-6 text-gray-600" />
            )}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  onClick={() => {
                    setCurrentTool(tool.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center space-x-2 w-full px-4 py-3 rounded-lg font-medium transition-colors ${
                    currentTool === tool.id
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
