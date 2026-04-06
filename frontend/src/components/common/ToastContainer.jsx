import React from 'react';
import { useNotificationStore } from '../../store/notificationStore';

const Toast = ({ notification }) => {
  const removeNotification = useNotificationStore((state) => state.removeNotification);

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return (
          <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  return (
    <div className="flex items-center w-full max-w-xs p-4 mb-4 text-[var(--text-primary)] bg-[var(--bg-primary)] rounded-xl shadow-2xl border border-[var(--border-primary)] transition-all animate-in slide-in-from-right-full duration-300">
      <div className="inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg bg-[var(--bg-secondary)]">
        {getIcon()}
      </div>
      <div className="ml-3 text-sm font-semibold">{notification.message}</div>
      <button
        onClick={() => removeNotification(notification.id)}
        className="ml-auto -mx-1.5 -my-1.5 p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-[var(--bg-secondary)] inline-flex h-8 w-8 transition-colors"
        aria-label="Close"
      >
        <span className="sr-only">Close</span>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 14 14">
          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
        </svg>
      </button>
    </div>
  );
};

export const ToastContainer = () => {
  const notifications = useNotificationStore((state) => state.notifications);

  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col items-end pointer-events-none">
      <div className="pointer-events-auto flex flex-col items-end">
        {notifications.map((n) => (
          <Toast key={n.id} notification={n} />
        ))}
      </div>
    </div>
  );
};
