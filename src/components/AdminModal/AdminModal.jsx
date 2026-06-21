import { useEffect } from "react";
import { X } from "lucide-react";

export default function AdminModal({
  isOpen,
  title,
  onClose,
  onSave,
  children,
  saveLabel = "Save",
  cancelLabel = "Cancel",
  isSaving = false,
}) {
  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col border border-gray-100 mx-4 sm:mx-0">
        {/* Header */}
        <div className="sticky top-0 bg-surface border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-serif font-bold text-text-primary">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-brand-light rounded-lg transition"
            aria-label="Close dialog"
          >
            <X size={20} className="text-text-tertiary" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-6">{children}</div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-surface-2 border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-text-secondary hover:bg-surface-2 transition disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onSave}
            disabled={isSaving}
            className="px-4 py-2 bg-brand hover:bg-brand-hover text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
          >
            {isSaving ? "Saving..." : saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
