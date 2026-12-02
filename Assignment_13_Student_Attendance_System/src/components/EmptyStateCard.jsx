import React from 'react';
import { Database, UserPlus } from 'lucide-react';

export const EmptyStateCard = ({
  title = 'No Students Registered Yet',
  description = 'Add your own students with Student ID, Name, Department, Semester, Section, and Email to start marking attendance, viewing charts, and exporting CSV reports.',
  onAddStudent,
  showAddButton = true,
}) => {
  return (
    <div className="glass-card empty-state-card">
      <div className="empty-state-icon">
        <Database size={28} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {showAddButton && onAddStudent && (
        <div className="empty-state-actions">
          <button type="button" className="btn btn-primary" onClick={onAddStudent}>
            <UserPlus size={17} />
            <span>Add First Student</span>
          </button>
        </div>
      )}
      <div className="empty-state-footnote mono">
        Redux Toolkit Store · localStorage Sync
      </div>
    </div>
  );
};
