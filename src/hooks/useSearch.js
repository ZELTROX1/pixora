import { useState, useCallback } from 'react';
import { mockImages } from '../data/mockData';
import { useApp } from '../context/AppContext';

export const useSearch = () => {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState('text');
  const [uploadedImage, setUploadedImage] = useState(null);
  const { addToHistory, showToast } = useApp();

  const performSearch = useCallback(
    (query, mode = 'text') => {
      if (!query.trim()) {
        showToast('Please enter a search query', 'error');
        return;
      }

      setIsLoading(true);
      setSearchQuery(query);
      setSearchMode(mode);

      // Simulate search delay with embedding computation
      setTimeout(() => {
        // Mock scoring - in real app this would come from backend embeddings
        const scored = mockImages
          .map((img) => ({
            ...img,
            similarity: (0.55 + Math.random() * 0.45).toFixed(2),
          }))
          .sort((a, b) => b.similarity - a.similarity);

        setResults(scored);
        addToHistory(query, mode, scored.length, scored.slice(0, 4));
        setIsLoading(false);

        // POST /search integration point
        // const payload = { query, top_k: topK, mode };
        // fetch(`${settings.apiBaseURL}/search`, {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(payload)
        // });
      }, 1500);
    },
    [addToHistory, showToast]
  );

  const filterByTopK = useCallback((topK) => {
    return results.slice(0, topK);
  }, [results]);

  const sortResults = useCallback(
    (sortBy) => {
      let sorted = [...results];
      if (sortBy === 'name') {
        sorted.sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortBy === 'size') {
        sorted.sort((a, b) => parseFloat(b.fileSize) - parseFloat(a.fileSize));
      } else {
        sorted.sort((a, b) => b.similarity - a.similarity);
      }
      return sorted;
    },
    [results]
  );

  const clearResults = useCallback(() => {
    setResults([]);
    setSearchQuery('');
    setUploadedImage(null);
  }, []);

  return {
    results,
    isLoading,
    searchQuery,
    searchMode,
    uploadedImage,
    setUploadedImage,
    performSearch,
    filterByTopK,
    sortResults,
    clearResults,
    setSearchMode,
  };
};
