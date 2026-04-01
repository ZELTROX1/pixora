import React from 'react';
import { useApp } from '../../context/AppContext';

const ImageCard = ({ image, onClick, layout = 'grid' }) => {
  const { setSelectedImage } = useApp();

  const handleClick = () => {
    setSelectedImage(image);
    onClick?.(image);
  };

  if (layout === 'list') {
    return (
      <div
        onClick={handleClick}
        className="card p-4 flex items-center gap-4 cursor-pointer"
      >
        <div className="flex-shrink-0 w-20 h-20 bg-dark-secondary rounded flex items-center justify-center text-3xl">
          {image.emoji}
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-white mb-1">{image.name}</h4>
          <p className="text-sm text-gray-400">{image.path}</p>
        </div>
        <div className="text-right">
          <div className="font-semibold text-highlight">
            {(image.similarity * 100).toFixed(0)}%
          </div>
          <p className="text-xs text-gray-500">Match</p>
        </div>
      </div>
    );
  }

  return (
    <div onClick={handleClick} className="card cursor-pointer group">
      <div className="relative bg-dark-secondary aspect-square flex items-center justify-center text-5xl overflow-hidden">
        {image.emoji}
        <div className="badge absolute top-3 right-3">
          {(image.similarity * 100).toFixed(0)}%
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-medium text-white truncate text-sm mb-2">
          {image.name}
        </h4>
        <div className="w-full h-1 bg-dark-secondary rounded overflow-hidden mb-1">
          <div
            className="h-full bg-gradient-to-r from-highlight to-accent-primary fill-bar"
            style={{ '--fill-width': `${image.similarity * 100}%` }}
          />
        </div>
        <p className="text-xs text-gray-400">{image.similarity}</p>
      </div>
    </div>
  );
};

export default ImageCard;
