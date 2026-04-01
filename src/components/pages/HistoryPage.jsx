import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatTimeAgo } from '../../utils/helpers';

const HistoryPage = () => {
  const { searchHistory, clearHistory, showToast } = useApp();

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all search history?')) {
      clearHistory();
      showToast('Search history cleared', 'success');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2>Search History</h2>
          <p className="text-gray-400">Your recent queries</p>
        </div>
        <button
          onClick={handleClearHistory}
          className="btn-secondary text-red-500 border-red-500"
        >
          Clear History
        </button>
      </div>

      {searchHistory.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">No search history yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {searchHistory.map((item, idx) => (
            <div key={idx} className="card p-6 flex items-center justify-between hover:bg-dark-tertiary hover:bg-opacity-50">
              <div className="flex items-center gap-4 flex-1">
                <span className="text-2xl">🔍</span>
                <div className="flex-1">
                  <h4 className="text-white font-medium mb-1">{item.query}</h4>
                  <p className="text-sm text-gray-400">
                    {item.resultCount} results · {item.mode} · {formatTimeAgo(item.time)}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 ml-4">
                {item.previews.slice(0, 4).map((preview, pidx) => (
                  <div
                    key={pidx}
                    className="w-10 h-10 bg-dark-secondary rounded flex items-center justify-center text-sm border border-gray-700"
                  >
                    {preview.emoji}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
