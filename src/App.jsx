import React, { useState, useEffect } from 'react';
import './index.css';
import AppLayout from './components/layout/AppLayout';
import SearchPage from './components/pages/SearchPage';
import UploadPage from './components/pages/UploadPage';
import GalleryPage from './components/pages/GalleryPage';
import HistoryPage from './components/pages/HistoryPage';
import SettingsPage from './components/pages/SettingsPage';
import ImageModal from './components/ui/ImageModal';
import { ToastContainer } from './components/ui/Toast';
import { useApp } from './context/AppContext';

const App = () => {
  const [currentPage, setCurrentPage] = useState('search');
  const { loadSettings } = useApp();

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const pageTitles = {
    search: '🔍 Find Images',
    upload: '⬆️ Upload Images',
    gallery: '🖼️ Gallery',
    history: '⏱️ History',
    settings: '⚙️ Settings',
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'search':
        return <SearchPage />;
      case 'upload':
        return <UploadPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'history':
        return <HistoryPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <SearchPage />;
    }
  };

  return (
    <AppLayout
      currentPage={currentPage}
      onPageChange={setCurrentPage}
      onUploadClick={() => setCurrentPage('upload')}
      pageTitle={pageTitles[currentPage]}
    >
      {renderPage()}
      <ImageModal />
      <ToastContainer />
    </AppLayout>
  );
};

export default App;
