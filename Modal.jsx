import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from "./Button";

// Reusable Modal - backdrop, centered, focus-trap, ESC/close
// Why? Consistent forms (Add/Edit), animations, accessible. Wrap any form inside.
const Modal = ({ 
  isOpen, 
  onClose, 
  title = 'Modal Title',
  children,
  loading = false,
  confirmText = 'Save',
  onConfirm,
  size = 'md', // 'sm', 'md', 'lg'
  className = ''
}) => {
  const overlayRef = useRef(null);
  const contentRef = useRef(null);

  // ESC key close
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Close on backdrop click (not content)
  useEffect(() => {
    const handleOverlayClick = (e) => {
      if (e.target === overlayRef.current) onClose();
    };
    if (isOpen) overlayRef.current?.addEventListener('click', handleOverlayClick);
    return () => overlayRef.current?.removeEventListener('click', handleOverlayClick);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl'
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-opacity duration-200"
      ref={overlayRef}
    >
      <div
        ref={contentRef}
        className={`
          relative max-h-[90vh] w-full ${sizes[size]} overflow-y-auto rounded-2xl
          border border-slate-800 bg-slate-900 shadow-2xl
          transition-transform duration-200 ease-out
          ${className}
        `}
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-800 p-6 bg-slate-900/80 backdrop-blur-sm rounded-t-2xl">
          <h3 className="text-xl font-semibold text-slate-100">{title}</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
            disabled={loading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="p-6">
          {children}
        </div>

        {/* Footer */}
        {onConfirm && (
          <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-800 p-6 bg-slate-900/80 backdrop-blur-sm rounded-b-2xl">
            <Button 
              variant="ghost" 
              onClick={onClose} 
              disabled={loading}
            >
              Cancel
            </Button>
            <Button variant="primary" loading={loading} onClick={onConfirm} disabled={loading}>
              {confirmText}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;

