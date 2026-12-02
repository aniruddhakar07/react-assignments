export function CatalogSkeletonGrid({ count = 8 }) {
  return (
    <div className="products-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-media shimmer" />
          <div className="skeleton-body">
            <div className="skeleton-line w-40 shimmer" />
            <div className="skeleton-line w-90 shimmer" />
            <div className="skeleton-line w-75 shimmer" />
            <div className="skeleton-footer">
              <div className="skeleton-line w-30 shimmer" />
              <div className="skeleton-pill shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="detail-skeleton" aria-busy="true" aria-label="Loading product details">
      <div className="detail-skeleton-media shimmer" />
      <div className="detail-skeleton-info">
        <div className="skeleton-line w-30 shimmer" />
        <div className="skeleton-line w-90 h-lg shimmer" />
        <div className="skeleton-line w-40 h-lg shimmer" />
        <div className="skeleton-line w-100 shimmer" />
        <div className="skeleton-line w-90 shimmer" />
        <div className="skeleton-line w-75 shimmer" />
      </div>
    </div>
  );
}
