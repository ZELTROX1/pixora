import React, { useState } from 'react';
import { useUpload } from '../../hooks/useUpload';
import { useApp } from '../../context/AppContext';

const UploadPage = () => {
  const {
    uploadedFiles,
    isUploading,
    uploadProgress,
    currentStep,
    addFiles,
    removeFile,
    startUpload,
  } = useUpload();

  const { showToast } = useApp();

  const [collectionName, setCollectionName] = useState('');
  const [embeddingModel, setEmbeddingModel] = useState('clip-vitb32');
  const [autoTag, setAutoTag] = useState(true);
  const [visibility, setVisibility] = useState('private');

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('ring-2', 'ring-accent-primary');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('ring-2', 'ring-accent-primary');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-accent-primary');
    addFiles(e.dataTransfer.files);
  };

  const handleFileSelect = (e) => {
    addFiles(e.target.files);
  };

  const steps = [
    'Uploading files',
    'Generating CLIP embeddings',
    'Indexing in FAISS',
    'Storing metadata',
  ];

  return (
    <div>
      <h2>Upload Images</h2>
      <p className="text-gray-400 mb-8">
        Add images to your collection. They'll be automatically indexed with CLIP embeddings.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Zone */}
        <div>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className="border-2 border-dashed border-gray-700 rounded-lg p-12 text-center cursor-pointer transition-all hover:border-highlight hover:bg-highlight hover:bg-opacity-5"
            onClick={() => document.getElementById('uploadInput').click()}
          >
            <div className="text-5xl mb-4">☁️</div>
            <p className="text-gray-300 mb-1">Drag and drop images here</p>
            <p className="text-gray-500 text-sm">or click to browse (JPG, PNG, WebP)</p>
            <input
              id="uploadInput"
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* File Queue */}
          {uploadedFiles.length > 0 && (
            <div className="mt-8">
              <p className="text-white font-medium mb-4">
                {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''} selected
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {uploadedFiles.map((file) => (
                  <div key={file.id} className="card p-4 text-center">
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-sm text-gray-300 truncate mb-1">{file.name}</p>
                    <p className="text-xs text-gray-500 mb-3">{file.size} MB</p>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="btn-danger text-xs w-full"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Upload Options */}
        <div className="card p-6">
          <div className="form-group">
            <label className="form-label">Collection Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., 'Autumn 2025'"
              value={collectionName}
              onChange={(e) => setCollectionName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Embedding Model</label>
            <select
              className="form-select"
              value={embeddingModel}
              onChange={(e) => setEmbeddingModel(e.target.value)}
            >
              <option value="clip-vitb32">CLIP ViT-B/32</option>
              <option value="clip-vitl14">CLIP ViT-L/14</option>
              <option value="openclip">OpenCLIP</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Auto-tag Images</label>
            <button
              type="button"
              onClick={() => setAutoTag(!autoTag)}
              className={`relative inline-flex h-6 w-12 items-center rounded-full cursor-pointer transition-colors ${
                autoTag ? 'bg-accent-primary' : 'bg-dark-secondary'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  autoTag ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
            <span className="ml-3 text-gray-400 text-sm">
              {autoTag ? 'Enabled' : 'Disabled'}
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Visibility</label>
            <select
              className="form-select"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
            >
              <option value="private">Private</option>
              <option value="team">Team</option>
              <option value="public">Public</option>
            </select>
          </div>

          <button
            onClick={() => startUpload({ collection: collectionName, model: embeddingModel })}
            disabled={uploadedFiles.length === 0 || isUploading}
            className="btn-primary w-full mt-6"
          >
            {isUploading ? 'Uploading...' : 'Start Upload & Index'}
          </button>

          {/* Progress Steps */}
          {isUploading && (
            <div className="mt-8 space-y-3">
              {steps.map((step, idx) => {
                let stepStatus = 'pending';
                if (idx < currentStep) stepStatus = 'completed';
                else if (idx === currentStep) stepStatus = 'in-progress';

                return (
                  <div key={idx} className="card p-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-semibold ${
                          stepStatus === 'completed'
                            ? 'bg-highlight text-dark-bg'
                            : stepStatus === 'in-progress'
                            ? 'bg-accent-primary text-white'
                            : 'bg-dark-secondary text-gray-400'
                        }`}
                      >
                        {stepStatus === 'completed' ? '✓' : idx + 1}
                      </div>
                      <div className="flex-1">
                        <p
                          className={`text-sm font-medium ${
                            stepStatus === 'in-progress' ? 'text-accent-primary' : 'text-gray-400'
                          }`}
                        >
                          {step}
                        </p>
                        <div className="h-1 bg-dark-secondary rounded mt-2 overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r from-accent-primary to-highlight transition-all ${
                              stepStatus !== 'pending' ? 'w-full' : 'w-0'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
