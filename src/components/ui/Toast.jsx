import React from 'react';
import { useApp } from '../../context/AppContext';

const Toast = ({ toast }) => {
  const { removeToast } = useApp();
  const bgColor = {
    success: 'border-l-green-500',
    error: 'border-l-red-500',
    info: 'border-l-accent-primary',
  }[toast.type];

  return (
    <div
      className={`slide-in fixed bottom-8 right-8 max-w-xs bg-dark-tertiary border ${bgColor} border-gray-700 rounded px-6 py-4 text-white shadow-lg`}
      onAnimationEnd={() => {
        setTimeout(() => removeToast(toast.id), 2700);
      }}
    >
      <p>{toast.message}</p>
    </div>
  );
};

export const ToastContainer = () => {
  const { toasts } = useApp();
  return (
    <div className="fixed bottom-0 right-0 z-50 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} />
        </div>
      ))}
    </div>
  );
};

export default Toast;
