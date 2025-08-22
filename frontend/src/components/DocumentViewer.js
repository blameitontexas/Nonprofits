import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, Download, ExternalLink, X, Calendar, 
  User, Clock, Share, Printer, Search, ZoomIn, ZoomOut
} from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DocumentViewer = ({ documentType, isOpen, onClose }) => {
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [fontSize, setFontSize] = useState(16);

  const documentConfig = {
    'synaptech-mind-map': {
      title: '🧠 SynapTECH Mind Map',
      endpoint: '/api/documents/synaptech-mind-map',
      description: 'Complete ecosystem visualization with interconnections'
    },
    'white-paper': {
      title: '📄 Technical White Paper',
      endpoint: '/api/documents/white-paper',
      description: '15-page technical implementation guide'
    },
    '501c3-checklist': {
      title: '📋 501(c)(3) Checklist',
      endpoint: '/api/documents/501c3-checklist',
      description: '85% ready for IRS filing'
    }
  };

  useEffect(() => {
    if (isOpen && documentType) {
      fetchDocument();
    }
  }, [isOpen, documentType]);

  const fetchDocument = async () => {
    if (!documentType || !documentConfig[documentType]) {
      setError('Invalid document type');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const config = documentConfig[documentType];
      const response = await axios.get(`${API}${config.endpoint}`);
      setDocument(response.data);
    } catch (error) {
      console.error('Failed to fetch document:', error);
      setError('Failed to load document. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderMarkdown = (content) => {
    if (!content) return null;

    // Simple markdown renderer for basic formatting
    const lines = content.split('\n');
    const elements = [];
    let currentElement = '';
    let elementType = 'p';
    let listItems = [];
    let inList = false;

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Handle headers
      if (trimmed.startsWith('# ')) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 mb-4 ml-4">
              {listItems.map((item, i) => (
                <li key={i} className="text-gray-700">{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (currentElement) {
          elements.push(<p key={index - 1} className="mb-4 text-gray-700 leading-relaxed">{currentElement}</p>);
          currentElement = '';
        }
        elements.push(
          <h1 key={index} className="text-3xl font-bold text-gray-900 mb-6 mt-8 border-b-2 border-blue-600 pb-2">
            {trimmed.substring(2)}
          </h1>
        );
      } else if (trimmed.startsWith('## ')) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 mb-4 ml-4">
              {listItems.map((item, i) => (
                <li key={i} className="text-gray-700">{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (currentElement) {
          elements.push(<p key={index - 1} className="mb-4 text-gray-700 leading-relaxed">{currentElement}</p>);
          currentElement = '';
        }
        elements.push(
          <h2 key={index} className="text-2xl font-bold text-gray-800 mb-4 mt-6">
            {trimmed.substring(3)}
          </h2>
        );
      } else if (trimmed.startsWith('### ')) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 mb-4 ml-4">
              {listItems.map((item, i) => (
                <li key={i} className="text-gray-700">{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (currentElement) {
          elements.push(<p key={index - 1} className="mb-4 text-gray-700 leading-relaxed">{currentElement}</p>);
          currentElement = '';
        }
        elements.push(
          <h3 key={index} className="text-xl font-semibold text-gray-800 mb-3 mt-4">
            {trimmed.substring(4)}
          </h3>
        );
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        if (currentElement) {
          elements.push(<p key={index - 1} className="mb-4 text-gray-700 leading-relaxed">{currentElement}</p>);
          currentElement = '';
        }
        inList = true;
        listItems.push(trimmed.substring(2));
      } else if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 mb-4 ml-4">
              {listItems.map((item, i) => (
                <li key={i} className="text-gray-700">{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (currentElement) {
          elements.push(<p key={index - 1} className="mb-4 text-gray-700 leading-relaxed">{currentElement}</p>);
          currentElement = '';
        }
        elements.push(
          <div key={index} className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
            <p className="font-semibold text-blue-900">{trimmed.slice(2, -2)}</p>
          </div>
        );
      } else if (trimmed === '') {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 mb-4 ml-4">
              {listItems.map((item, i) => (
                <li key={i} className="text-gray-700">{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (currentElement) {
          elements.push(<p key={index} className="mb-4 text-gray-700 leading-relaxed">{currentElement}</p>);
          currentElement = '';
        }
      } else {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 mb-4 ml-4">
              {listItems.map((item, i) => (
                <li key={i} className="text-gray-700">{item}</li>
              ))}
            </ul>
          );
          listItems = [];
          inList = false;
        }
        if (currentElement) currentElement += ' ';
        currentElement += line;
      }
    });

    // Handle remaining content
    if (inList && listItems.length > 0) {
      elements.push(
        <ul key="final-list" className="list-disc list-inside space-y-1 mb-4 ml-4">
          {listItems.map((item, i) => (
            <li key={i} className="text-gray-700">{item}</li>
          ))}
        </ul>
      );
    }
    if (currentElement) {
      elements.push(<p key="final-p" className="mb-4 text-gray-700 leading-relaxed">{currentElement}</p>);
    }

    return elements;
  };

  const handleDownload = () => {
    if (!document) return;

    const blob = new Blob([document.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${documentType}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const highlightSearch = (text) => {
    if (!searchTerm || !text) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
  };

  if (!isOpen) return null;

  const config = documentConfig[documentType];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{config?.title || 'Document'}</h2>
              <p className="text-blue-100">{config?.description}</p>
              {document && (
                <div className="flex items-center space-x-4 mt-3 text-sm text-blue-100">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>Updated: {new Date(document.last_updated).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <FileText className="h-4 w-4" />
                    <span>Type: {document.type}</span>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors ml-4"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="border-b border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search document..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-sm text-gray-600 min-w-[3rem] text-center">{fontSize}px</span>
                <button
                  onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
              
              <div className="border-l border-gray-300 pl-2 flex items-center space-x-2">
                <button
                  onClick={handleDownload}
                  disabled={!document}
                  className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded text-sm disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  <span>Download</span>
                </button>
                <button
                  onClick={handlePrint}
                  disabled={!document}
                  className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded text-sm disabled:opacity-50"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ height: 'calc(95vh - 200px)' }}>
          {loading && (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          )}

          {error && (
            <div className="p-8 text-center">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-red-600">{error}</p>
                <button
                  onClick={fetchDocument}
                  className="mt-3 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {document && !loading && !error && (
            <div className="p-8">
              <div 
                className="prose prose-lg max-w-none"
                style={{ fontSize: `${fontSize}px` }}
              >
                {renderMarkdown(document.content)}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {document && (
          <div className="border-t border-gray-200 bg-gray-50 px-6 py-3">
            <div className="flex justify-between items-center text-sm text-gray-600">
              <div>
                <span className="font-medium">SynapTECH Research Foundation</span> • 
                <span className="ml-1">admin@synaptechresearchfoundation.org</span>
              </div>
              <div>
                Document ID: {documentType}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default DocumentViewer;