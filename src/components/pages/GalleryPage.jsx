import React, { useState, useMemo } from 'react';
import { mockImages } from '../../data/mockData';
import ImageGrid from '../ui/ImageGrid';

const GalleryPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['all', 'nature', 'urban', 'people', 'food', 'abstract'];

  const filteredImages = useMemo(() => {
    let results = mockImages;

    if (selectedCategory !== 'all') {
      results = results.filter((img) => img.category === selectedCategory);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(
        (img) =>
          img.name.toLowerCase().includes(term) ||
          img.collection.toLowerCase().includes(term)
      );
    }

    return results;
  }, [selectedCategory, searchTerm]);

  return (
    <div>
      <h2>Image Gallery</h2>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {[
          { value: '2,847', label: 'Total Images' },
          { value: '18', label: 'Collections' },
          { value: '0.87', label: 'Avg Similarity' },
          { value: '1.2 GB', label: 'Index Size' },
        ].map((stat) => (
          <div key={stat.label} className="card p-6 text-center">
            <div className="text-4xl font-serif text-accent-light mb-2">
              {stat.value}
            </div>
            <p className="text-gray-400 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`chip ${selectedCategory === category ? 'active' : ''}`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search gallery..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input w-full sm:w-64"
        />
      </div>

      {/* Gallery Grid */}
      <ImageGrid images={filteredImages} onImageClick={() => {}} />

      {filteredImages.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">No images found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
