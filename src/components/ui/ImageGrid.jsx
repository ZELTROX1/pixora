import React from 'react';
import ImageCard from './ImageCard';

const ImageGrid = ({ images, onImageClick, layout = 'grid', topK = null }) => {
  const displayImages = topK ? images.slice(0, topK) : images;

  if (layout === 'list') {
    return (
      <div className="space-y-3">
        {displayImages.map((image) => (
          <ImageCard
            key={image.id}
            image={image}
            onClick={onImageClick}
            layout="list"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {displayImages.map((image) => (
        <ImageCard
          key={image.id}
          image={image}
          onClick={onImageClick}
          layout="grid"
        />
      ))}
    </div>
  );
};

export default ImageGrid;
