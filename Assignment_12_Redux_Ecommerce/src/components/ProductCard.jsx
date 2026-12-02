import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, Heart, Minus, Plus, ShoppingCart } from 'lucide-react';
import {
  addToCart,
  decrementQuantity,
  incrementQuantity,
} from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/preferencesSlice';
import { formatCategoryLabel, formatPrice } from '../utils/pricing';
import { emitToast } from '../utils/toastBus';

function ProductCard({
  product,
  quantityInCart = 0,
  isWishlisted = false,
  viewMode = 'grid',
  priority = false,
  onQuickView,
}) {
  const dispatch = useDispatch();
  const currency = useSelector((state) => state.preferences.currency);

  const handleAdd = () => {
    dispatch(addToCart({ product, quantity: 1 }));
    emitToast({
      title: 'Added to cart',
      description: product.title.length > 48 ? `${product.title.slice(0, 48)}…` : product.title,
      variant: 'success',
    });
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product.id));
    emitToast({
      title: isWishlisted ? 'Removed from saved items' : 'Saved to wishlist',
      description: 'Preferences synced to localStorage.',
      variant: 'info',
    });
  };

  return (
    <article className={`product-card ${viewMode === 'list' ? 'product-card-list' : ''}`}>
      <div className="product-media-wrap">
        <Link to={`/product/${product.id}`} className="product-image-stage">
          <img
            src={product.image}
            alt={product.title}
            width={640}
            height={640}
            decoding="async"
            loading={priority ? undefined : 'lazy'}
            fetchpriority={priority ? 'high' : undefined}
            className="product-image"
          />
        </Link>

        <span className="product-category-tag">
          {formatCategoryLabel(product.category)}
        </span>

        <button
          type="button"
          onClick={handleWishlist}
          className={`btn-wishlist ${isWishlisted ? 'active' : ''}`}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        <button
          type="button"
          onClick={() => onQuickView?.(product)}
          className="btn-quick-view-float"
        >
          <Eye size={14} />
          <span>Quick View</span>
        </button>
      </div>

      <div className="product-content">
        <div className="product-meta-row">
          <span className="sku-pill mono">ID #{product.id}</span>
          <span className="sku-pill mono text-emerald">In Stock</span>
        </div>

        <Link to={`/product/${product.id}`} className="product-title-link">
          <h3 className="product-title">{product.title}</h3>
        </Link>

        <p className="product-desc-snippet">{product.description}</p>

        <div className="product-footer">
          <div className="product-price-col">
            <span className="price-label">Price</span>
            <strong className="product-price mono">
              {formatPrice(product.price, currency)}
            </strong>
          </div>

          <div className="product-actions-row">
            <button
              type="button"
              onClick={() => onQuickView?.(product)}
              className="btn-secondary-sm quick-view-inline"
              title="Quick view product"
            >
              <Eye size={15} />
              <span>Preview</span>
            </button>

            {quantityInCart > 0 ? (
              <div className="qty-stepper-compact" aria-label="Adjust cart quantity">
                <button
                  type="button"
                  onClick={() => dispatch(decrementQuantity(product.id))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="mono">{quantityInCart}</span>
                <button
                  type="button"
                  onClick={() => dispatch(incrementQuantity(product.id))}
                  disabled={quantityInCart >= 99}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="btn-primary-sm"
              >
                <ShoppingCart size={15} />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);
