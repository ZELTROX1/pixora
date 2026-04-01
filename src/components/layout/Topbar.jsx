import React from 'react';

const Topbar = ({ pageTitle, onUploadClick }) => {
  return (
    <div className="fixed left-56 right-0 top-0 h-20 bg-dark-secondary border-b border-gray-700 flex items-center justify-between px-8 z-40">
      <div className="font-serif text-2xl font-normal text-white">
        {pageTitle}
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={onUploadClick}
          className="btn-primary text-sm"
        >
          + Upload
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-primary to-highlight flex items-center justify-center text-white font-semibold cursor-pointer hover:shadow-lg transition-all">
          👤
        </div>
      </div>
    </div>
  );
};

export default Topbar;
