import { memo } from 'react';
import { Layers } from 'lucide-react';

function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Layers size={16} />
          <span>FluxMart · Assignment 12 — Redux Toolkit E-Commerce</span>
        </div>
        <div className="footer-badges mono">
          <span>configureStore</span>
          <span>createEntityAdapter</span>
          <span>createAsyncThunk</span>
          <span>createSelector</span>
          <span>Custom Middleware</span>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
