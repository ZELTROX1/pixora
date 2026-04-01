import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

const SettingsPage = () => {
  const { settings, updateSettings, showToast } = useApp();
  const [formValues, setFormValues] = useState(settings);
  const [connectionStatus, setConnectionStatus] = useState(null);

  useEffect(() => {
    setFormValues(settings);
  }, [settings]);

  const handleInputChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleTestConnection = () => {
    setConnectionStatus('testing');
    // GET /health integration point
    setTimeout(() => {
      setConnectionStatus({
        success: true,
        vectorCount: 2847,
        indexSize: '1.2 GB',
      });
    }, 1000);
  };

  const handleSaveSettings = () => {
    updateSettings(formValues);
    showToast('Settings saved successfully', 'success');
  };

  return (
    <div>
      <h2>Settings</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Backend API Section */}
        <div className="card p-6">
          <h3 className="text-lg font-serif mb-6">Backend API</h3>

          <div className="form-group">
            <label className="form-label">API Base URL</label>
            <input
              type="text"
              className="form-input"
              placeholder="http://localhost:8000"
              value={formValues.apiBaseURL}
              onChange={(e) => handleInputChange('apiBaseURL', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">API Key</label>
            <input
              type="password"
              className="form-input"
              placeholder="Your API key"
              value={formValues.apiKey}
              onChange={(e) => handleInputChange('apiKey', e.target.value)}
            />
          </div>

          <button
            onClick={handleTestConnection}
            className="btn-primary mb-4"
          >
            Test Connection
          </button>

          {connectionStatus === 'testing' && (
            <div className="text-gray-400 text-sm">Testing connection...</div>
          )}

          {typeof connectionStatus === 'object' && connectionStatus.success && (
            <div className="p-4 bg-dark-secondary border-l-4 border-green-500 rounded text-green-400 text-sm">
              ✓ Connection successful | Vector count: {connectionStatus.vectorCount} | Index size:{' '}
              {connectionStatus.indexSize}
            </div>
          )}
        </div>

        {/* Search Defaults Section */}
        <div className="card p-6">
          <h3 className="text-lg font-serif mb-6">Search Defaults</h3>

          <div className="form-group">
            <label className="form-label">Top-K Results</label>
            <input
              type="number"
              min="1"
              max="100"
              className="form-input"
              value={formValues.defaultTopK}
              onChange={(e) => handleInputChange('defaultTopK', parseInt(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Similarity Threshold</label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.1"
              className="form-input"
              value={formValues.similarityThreshold}
              onChange={(e) =>
                handleInputChange('similarityThreshold', parseFloat(e.target.value))
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Distance Metric</label>
            <select
              className="form-select"
              value={formValues.distanceMetric}
              onChange={(e) => handleInputChange('distanceMetric', e.target.value)}
            >
              <option value="cosine">Cosine</option>
              <option value="euclidean">Euclidean</option>
              <option value="dot">Dot Product</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Vector Index Type</label>
            <select
              className="form-select"
              value={formValues.indexType}
              onChange={(e) => handleInputChange('indexType', e.target.value)}
            >
              <option value="flat">FAISS Flat</option>
              <option value="ivf">IVF</option>
              <option value="annoy">Annoy</option>
            </select>
          </div>
        </div>
      </div>

      <button onClick={handleSaveSettings} className="btn-primary w-full mt-8">
        Save Settings
      </button>
    </div>
  );
};

export default SettingsPage;
