import React from 'react';
import { useApp } from '../../context/AppContext';
import { mockImages } from '../../data/mockData';

const ImageModal = () => {
  const { selectedImage, setSelectedImage, showToast } = useApp();

  if (!selectedImage) return null;

  const similar = mockImages
    .filter((img) => img.id !== selectedImage.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 8);

  const handleClose = (e) => {
    if (e.target.id === 'modal-overlay') {
      setSelectedImage(null);
    }
  };

  const handleDownload = () => {
    showToast(`Download started for ${selectedImage.name}`, 'success');
    setSelectedImage(null);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(selectedImage.path);
    showToast('Link copied to clipboard!', 'success');
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this image?')) {
      showToast('Image deleted successfully', 'success');
      setSelectedImage(null);
    }
  };

  return (
    <div
      id="modal-overlay"
      onClick={handleClose}
      className="fixed inset-0 bg-black bg-opacity-70 z-40 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-dark-secondary rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-700 fade-in"
      >
        <button
          onClick={() => setSelectedImage(null)}
          className="absolute top-6 right-6 text-gray-400 hover:text-white text-2xl z-10 bg-dark-tertiary rounded-full w-10 h-10 flex items-center justify-center"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
          {/* Left Side - Image */}
          <div>
            <div className="aspect-square bg-dark-tertiary rounded-lg flex items-center justify-center text-8xl border border-gray-700">
              {selectedImage.emoji}
            </div>
          </div>

          {/* Right Side - Details */}
          <div>
            <h2 className="text-4xl font-serif font-normal mb-6">
              {selectedImage.name}
            </h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-start border-b border-gray-700 pb-3">
                <span className="text-gray-400 text-sm">File Path</span>
                <span className="font-mono text-sm text-white bg-dark-primary px-3 py-1 rounded">
                  {selectedImage.path}
                </span>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-3">
                <span className="text-gray-400 text-sm">Similarity Score</span>
                <span className="text-white font-medium">
                  {(selectedImage.similarity * 100).toFixed(0)}%
                </span>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-3">
                <span className="text-gray-400 text-sm">Dimensions</span>
                <span className="text-white">{selectedImage.dimensions}</span>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-3">
                <span className="text-gray-400 text-sm">File Size</span>
                <span className="text-white">{selectedImage.fileSize}</span>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-3">
                <span className="text-gray-400 text-sm">Format</span>
                <span className="text-white">{selectedImage.format}</span>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-3">
                <span className="text-gray-400 text-sm">Collection</span>
                <span className="text-white">{selectedImage.collection}</span>
              </div>

              <div className="flex justify-between border-b border-gray-700 pb-3">
                <span className="text-gray-400 text-sm">Date Indexed</span>
                <span className="text-white">{selectedImage.dateIndexed}</span>
              </div>
            </div>

            {/* Tags */}
            <div className="mb-6">
              <div className="flex gap-2 flex-wrap">
                {selectedImage.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-dark-tertiary text-gray-300 rounded-full text-sm border border-gray-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              <button
                onClick={handleDownload}
                className="btn-secondary text-sm"
              >
                ⬇️ Download
              </button>
              <button
                onClick={handleCopyLink}
                className="btn-secondary text-sm"
              >
                🔗 Copy Link
              </button>
              <button
                onClick={handleDelete}
                className="btn-danger text-sm"
              >
                🗑️ Delete
              </button>
            </div>

            {/* Similar Images */}
            <div>
              <h3 className="text-lg font-serif mb-4">Similar Images</h3>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {similar.map((img) => (
                  <div
                    key={img.id}
                    className="flex-shrink-0 cursor-pointer group"
                  >
                    <div className="w-24 h-24 bg-dark-tertiary rounded flex items-center justify-center text-2xl border border-gray-700 group-hover:border-accent-primary transition-all">
                      {img.emoji}
                    </div>
                    <p className="text-xs text-center text-highlight font-medium mt-2">
                      {(img.similarity * 100).toFixed(0)}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
