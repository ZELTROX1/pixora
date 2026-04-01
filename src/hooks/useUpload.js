import { useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';

export const useUpload = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const { showToast } = useApp();

  const addFiles = useCallback((files) => {
    const newFiles = Array.from(files).map((file, idx) => ({
      id: `${Date.now()}_${idx}`,
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2),
      file,
    }));
    setUploadedFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const removeFile = useCallback((fileId) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
  }, []);

  const clearFiles = useCallback(() => {
    setUploadedFiles([]);
  }, []);

  const startUpload = useCallback(
    (options) => {
      if (uploadedFiles.length === 0) {
        showToast('Please select files to upload', 'error');
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);
      setCurrentStep(0);

      // Simulate upload steps
      const steps = [
        { label: 'Uploading files', duration: 2000 },
        { label: 'Generating CLIP embeddings', duration: 2000 },
        { label: 'Indexing in FAISS', duration: 1500 },
        { label: 'Storing metadata', duration: 1000 },
      ];

      let currentStepIdx = 0;

      const runStep = () => {
        if (currentStepIdx < steps.length) {
          setCurrentStep(currentStepIdx);
          setTimeout(() => {
            setUploadProgress(((currentStepIdx + 1) / steps.length) * 100);
            currentStepIdx++;
            runStep();
          }, steps[currentStepIdx].duration);
        } else {
          setIsUploading(false);
          showToast(
            `Successfully uploaded ${uploadedFiles.length} images and indexed with CLIP embeddings!`,
            'success'
          );
          setUploadedFiles([]);
          setUploadProgress(0);
          setCurrentStep(0);
        }
      };

      runStep();

      // POST /upload integration point
      // const formData = new FormData();
      // uploadedFiles.forEach((file) => {
      //   formData.append('files', file.file);
      // });
      // formData.append('collection', options.collection);
      // formData.append('model', options.model);
      // fetch(`${settings.apiBaseURL}/upload`, {
      //   method: 'POST',
      //   body: formData
      // });
    },
    [uploadedFiles, showToast]
  );

  return {
    uploadedFiles,
    isUploading,
    uploadProgress,
    currentStep,
    addFiles,
    removeFile,
    clearFiles,
    startUpload,
  };
};
