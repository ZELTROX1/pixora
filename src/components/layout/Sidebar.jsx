import React from 'react';

const Sidebar = ({ currentPage, onPageChange }) => {
  const navItems = [
    { id: 'search', label: 'Search', icon: '🔍' },
    { id: 'upload', label: 'Upload', icon: '⬆️' },
    { id: 'gallery', label: 'Gallery', icon: '🖼️' },
    { id: 'history', label: 'History', icon: '⏱️' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="fixed left-0 top-0 w-56 h-screen bg-dark-secondary border-r border-gray-700 flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-gray-700 flex items-center gap-3">
        <span className="text-3xl font-serif font-normal text-accent-primary">📸</span>
        <span className="font-serif text-2xl font-normal text-white">Pixora</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`w-full px-6 py-3 flex items-center gap-3 text-left transition-all border-l-4 ${
              currentPage === item.id
                ? 'bg-accent-primary bg-opacity-15 border-l-accent-primary text-accent-primary'
                : 'border-l-transparent text-gray-400 hover:text-white hover:bg-gray-800 hover:bg-opacity-50'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-gray-700 text-center text-xs text-gray-500">
        v1.0.0 · Embedding Model: CLIP
      </div>
    </div>
  );
};

export default Sidebar;
