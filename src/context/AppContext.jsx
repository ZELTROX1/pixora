import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);
  const [settings, setSettings] = useState({
    apiBaseURL: 'http://localhost:8000',
    apiKey: '',
    defaultTopK: 12,
    similarityThreshold: 0.5,
    distanceMetric: 'cosine',
    indexType: 'flat',
  });

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToHistory = useCallback((query, mode, resultCount, previews) => {
    setSearchHistory((prev) => [
      {
        query,
        mode,
        resultCount,
        previews,
        time: new Date(),
      },
      ...prev,
    ]);
  }, []);

  const clearHistory = useCallback(() => {
    setSearchHistory([]);
  }, []);

  const updateSettings = useCallback((newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    localStorage.setItem('pixora_settings', JSON.stringify(newSettings));
  }, []);

  const loadSettings = useCallback(() => {
    const saved = localStorage.getItem('pixora_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSettings((prev) => ({ ...prev, ...parsed }));
    }
  }, []);

  const value = {
    toasts,
    showToast,
    removeToast,
    selectedImage,
    setSelectedImage,
    searchHistory,
    addToHistory,
    clearHistory,
    settings,
    updateSettings,
    loadSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
