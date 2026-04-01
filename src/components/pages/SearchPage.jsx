import React, { useState } from 'react';
import { useSearch } from '../../hooks/useSearch';
import ImageGrid from '../ui/ImageGrid';

const SearchPage = () => {
  const {
    results,
    isLoading,
    searchQuery,
    searchMode,
    uploadedImage,
    setUploadedImage,
    performSearch,
    setSearchMode,
  } = useSearch();

  const [searchInput, setSearchInput] = useState('');
  const [topK, setTopK] = useState(12);
  const [sortBy, setSortBy] = useState('similarity');
  const [viewLayout, setViewLayout] = useState('grid');

  const suggestions = [
    'Sunset by the beach',
    'Busy city street',
    'Mountain landscape',
    'Modern architecture',
    'Wild animals',
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch(searchInput, searchMode);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('ring-2', 'ring-accent-primary');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('ring-2', 'ring-accent-primary');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-accent-primary');
    const files = e.dataTransfer.files;
    handleFiles(files);
  };

  const handleFileSelect = (e) => {
    handleFiles(e.target.files);
  };

  const handleFiles = (files) => {
    if (files.length > 0) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  let displayedResults = results;
  if (sortBy === 'name') {
    displayedResults = [...results].sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'size') {
    displayedResults = [...results].sort((a, b) => parseFloat(b.fileSize) - parseFloat(a.fileSize));
  }

  return (
    <>
      {/* Hero Section */}
      <div className="mb-12">
        <h1 className="bg-gradient-to-r from-white to-accent-light bg-clip-text text-transparent mb-3">
          Find images with natural language
        </h1>
        <p className="text-gray-400 text-lg">
          Describe what you're looking for and get instant results powered by embeddings
        </p>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            className="search-input"
            placeholder="e.g., 'sunset over mountains', 'colorful abstract art'"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn-primary flex items-center gap-2">
            <span>🔍</span>
            <span>Search</span>
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-6 border-b border-gray-700 mb-6">
          {['text', 'image', 'hybrid'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSearchMode(mode)}
              className={`tab-item capitalize ${searchMode === mode ? 'active' : ''}`}
            >
              {mode} Query
            </button>
          ))}
        </div>

        {/* Image Query Upload */}
        {(searchMode === 'image' || searchMode === 'hybrid') && (
          <div className="mb-6">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="border-2 border-dashed border-gray-700 rounded-lg p-12 text-center cursor-pointer transition-all hover:border-highlight hover:bg-highlight hover:bg-opacity-5"
              onClick={() => document.getElementById('imageInput').click()}
            >
              <div className="text-4xl mb-3">📁</div>
              <p className="text-gray-300 mb-1">Drag and drop your image here</p>
              <p className="text-gray-500 text-sm">or click to browse</p>
              <input
                id="imageInput"
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {uploadedImage && (
              <div className="mt-6 flex gap-4">
                <img
                  src={uploadedImage}
                  alt="Uploaded"
                  className="w-24 h-24 rounded object-cover border border-gray-700"
                />
                <button
                  type="button"
                  onClick={() => performSearch(searchInput, searchMode)}
                  className="btn-primary self-center"
                >
                  Search by Image
                </button>
              </div>
            )}
          </div>
        )}

        {/* Suggestions */}
        <div className="flex flex-wrap gap-3">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setSearchInput(suggestion);
                performSearch(suggestion, searchMode);
              }}
              className="chip"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </form>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-12 h-12 rounded-full border-4 border-gray-700 border-t-accent-primary spin-custom mb-4"></div>
          <p className="text-gray-400">Computing embeddings & retrieving results…</p>
        </div>
      )}

      {/* Results */}
      {!isLoading && results.length > 0 && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 flex-wrap">
            <p className="text-gray-400">
              Found <strong className="text-white">{results.length}</strong> results
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-gray-400 text-sm">Top-K</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={topK}
                  onChange={(e) => setTopK(parseInt(e.target.value))}
                  className="form-input w-20 text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-gray-400 text-sm">Sort</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select text-sm w-36"
                >
                  <option value="similarity">Similarity</option>
                  <option value="name">Name</option>
                  <option value="size">Size</option>
                </select>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setViewLayout('grid')}
                  className={`btn-toggle ${viewLayout === 'grid' ? 'active' : ''}`}
                  title="Grid view"
                >
                  ⊞
                </button>
                <button
                  onClick={() => setViewLayout('list')}
                  className={`btn-toggle ${viewLayout === 'list' ? 'active' : ''}`}
                  title="List view"
                >
                  ≡
                </button>
              </div>
            </div>
          </div>

          <ImageGrid
            images={displayedResults}
            topK={topK}
            layout={viewLayout}
            onImageClick={() => {}}
          />
        </>
      )}

      {!isLoading && results.length === 0 && searchQuery && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">No results found. Try a different query.</p>
        </div>
      )}
    </>
  );
};

export default SearchPage;
