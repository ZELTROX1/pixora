import React from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AppLayout = ({ currentPage, onPageChange, onUploadClick, pageTitle, children }) => {
  return (
    <div className="h-screen overflow-hidden">
      <Sidebar currentPage={currentPage} onPageChange={onPageChange} />
      <Topbar pageTitle={pageTitle} onUploadClick={onUploadClick} />
      <main className="fixed left-56 right-0 top-20 bottom-0 overflow-y-auto bg-dark-bg">
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
