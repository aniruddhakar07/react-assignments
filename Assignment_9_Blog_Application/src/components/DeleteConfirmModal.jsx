import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { API_BASE_URL } from '../api/blogApi';

export default function DeleteConfirmModal({
  blog,
  onClose,
  onConfirm,
  isDeleting
}) {
  if (!blog) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="delete-modal-card">
        <div className="delete-modal-top">
          <div className="delete-icon-circle">
            <AlertTriangle size={22} />
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label="Cancel deletion"
          >
            <X size={17} />
          </button>
        </div>

        <h3 className="delete-modal-title">Delete Blog Post?</h3>
        <p className="delete-modal-desc">
          You are about to permanently remove this article from the collection via
          Axios:
        </p>

        <div className="delete-target-box">
          <strong>{blog.title}</strong>
          <div className="delete-target-meta">
            <span>By {blog.author?.name || 'Author'}</span>
            <span>&bull;</span>
            <span>{blog.wordCount || 0} words</span>
            <span>&bull;</span>
            <code>
              DELETE {API_BASE_URL}/blogs/{blog.id}
            </code>
          </div>
        </div>

        <div className="delete-modal-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger-solid"
            onClick={() => onConfirm(blog.id)}
            disabled={isDeleting}
          >
            <Trash2 size={15} />
            <span>{isDeleting ? 'Deleting via Axios...' : 'Confirm Delete'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
