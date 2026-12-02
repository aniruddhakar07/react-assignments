import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowUpRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import { addToCart } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/preferencesSlice';
import {
  FREE_SHIPPING_THRESHOLD,
  formatCategoryLabel,
  formatPrice,
} from '../utils/pricing';
import { emitToast } from '../utils/toastBus';

export default function QuickViewModal({ product, onClose }) {
  const dispatch = useDispatch();
  const currency = useSelector((state) => state.preferences.currency);
  const wishlistIds = useSelector((state) => state.preferences.wishlistIds);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isWishlisted = wishlistIds.includes(product.id);

  const handleAddToCart = () => {
    dispatch(addToCart({ product, quantity }));
    emitToast({
      title: `Added ${quantity} item${quantity > 1 ? 's' : ''} to cart`,
      description:
        product.title.length > 52 ? `${product.title.slice(0, 52)}…` : product.title,
      variant: 'success',
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="quick-view-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div className="quick-view-grid">
          <div className="quick-view-image-frame">
            <img
              src={product.image}
              alt={product.title}
              width={640}
              height={640}
              decoding="async"
            />
          </div>

          <div className="quick-view-details">
            <div className="detail-badges-row">
              <span className="pill-category">
                {formatCategoryLabel(product.category)}
              </span>
            </div>

            <h2 id="quick-view-title" className="quick-view-title">
              {product.title}
            </h2>

            <div className="quick-view-price mono">
              {formatPrice(product.price, currency)}
            </div>

            <p className="quick-view-desc">{product.description}</p>

            <div className="quick-view-perks">
              <span>
                <Truck size={14} /> Free shipping over{' '}
                {formatPrice(FREE_SHIPPING_THRESHOLD, currency)} or with code FREESHIP
              </span>
              <span>
                <ShieldCheck size={14} /> Instant Redux entity cache hit
              </span>
            </div>

            <div className="quick-view-controls">
              <div className="qty-picker">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span className="mono">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  disabled={quantity >= 99}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="btn-primary flex-grow"
              >
                <ShoppingCart size={16} />
                <span>
                  Add to Cart · {formatPrice(product.price * quantity, currency)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => dispatch(toggleWishlist(product.id))}
                className={`btn-icon-outline ${isWishlisted ? 'wishlisted' : ''}`}
                aria-label="Toggle wishlist"
              >
                <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <Link
              to={`/product/${product.id}`}
              onClick={onClose}
              className="quick-view-full-link"
            >
              <span>Open Full Product Details Page</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
