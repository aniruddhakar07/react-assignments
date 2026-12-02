import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Zap,
} from 'lucide-react';
import {
  fetchProductById,
  fetchProducts,
  selectProductById,
  setSimulateApiError,
} from '../store/slices/productsSlice';
import { addToCart } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/preferencesSlice';
import {
  selectCartQuantityMap,
  selectRelatedProducts,
  selectWishlistLookup,
} from '../store/selectors';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { ProductDetailSkeleton } from '../components/ProductSkeleton';
import {
  BULK_SUBTOTAL_THRESHOLD,
  FREE_SHIPPING_THRESHOLD,
  formatCategoryLabel,
  formatPrice,
} from '../utils/pricing';
import { emitToast } from '../utils/toastBus';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const numericId = Number(id);
  const isInvalidId = Number.isNaN(numericId) || numericId <= 0;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const product = useSelector((state) =>
    isInvalidId ? undefined : selectProductById(state, numericId)
  );
  const status = useSelector((state) => state.products.status);
  const detailStatus = useSelector((state) => state.products.detailStatus);
  const detailError = useSelector((state) => state.products.detailError);
  const simulateApiError = useSelector((state) => state.products.simulateApiError);
  const currency = useSelector((state) => state.preferences.currency);
  const cartQtyMap = useSelector(selectCartQuantityMap);
  const wishlistLookup = useSelector(selectWishlistLookup);
  const relatedProducts = useSelector((state) =>
    selectRelatedProducts(state, product)
  );

  const [quantity, setQuantity] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const handleOpenQuickView = useCallback((item) => {
    setQuickViewProduct(item);
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  useEffect(() => {
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [numericId]);

  useEffect(() => {
    if (!product && !isInvalidId) {
      dispatch(fetchProductById(numericId));
    }
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [dispatch, isInvalidId, numericId, product, status]);

  const handleRetry = (clearSim = false) => {
    if (clearSim && simulateApiError) {
      dispatch(setSimulateApiError(false));
    }
    if (!isInvalidId) {
      dispatch(fetchProductById(numericId));
    }
    if (clearSim && status === 'failed') {
      dispatch(fetchProducts());
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(addToCart({ product, quantity }));
    emitToast({
      title: `Added ${quantity} × to Cart`,
      description:
        product.title.length > 56 ? `${product.title.slice(0, 56)}…` : product.title,
      variant: 'success',
    });
  };

  const handleBuyNow = () => {
    if (!product) return;
    dispatch(addToCart({ product, quantity }));
    navigate('/cart');
  };

  const isWishlisted = product ? Boolean(wishlistLookup[product.id]) : false;
  const qtyAlreadyInCart = product ? cartQtyMap[product.id] || 0 : 0;

  return (
    <section className="page-container">
      {/* Breadcrumb */}
      <div className="breadcrumb-bar">
        <Link to="/" className="back-link">
          <ArrowLeft size={15} />
          <span>Back to Catalog</span>
        </Link>
        {product && (
          <div className="breadcrumb-trail">
            <span>/</span>
            <span>{formatCategoryLabel(product.category)}</span>
            <span>/</span>
            <span className="mono">Entity #{product.id}</span>
          </div>
        )}
      </div>

      {isInvalidId ? (
        <div className="state-card state-card-error" role="alert">
          <div className="state-icon-circle state-icon-danger">
            <AlertTriangle size={28} />
          </div>
          <h2>Product Unavailable</h2>
          <p>
            &ldquo;{id}&rdquo; is not a valid product identifier. Please browse our catalog
            to view available products.
          </p>
          <div className="state-actions">
            <Link to="/" className="btn-primary">
              Back to Catalog
            </Link>
          </div>
        </div>
      ) : !product && detailStatus === 'loading' ? (
        <ProductDetailSkeleton />
      ) : !product && detailStatus === 'failed' ? (
        <div className="state-card state-card-error" role="alert">
          <div className="state-icon-circle state-icon-danger">
            <AlertTriangle size={28} />
          </div>
          <h2>Product Unavailable</h2>
          <p>{detailError || `Could not find product #${id}.`}</p>
          <div className="state-actions">
            {simulateApiError && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleRetry(true)}
              >
                <RefreshCw size={15} />
                <span>Disable Error Sim &amp; Retry</span>
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handleRetry(false)}
            >
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
            <Link to="/" className="btn-secondary">
              Back to Catalog
            </Link>
          </div>
        </div>
      ) : !product ? (
        <ProductDetailSkeleton />
      ) : (
        <>
          <div className="product-detail-card">
            <div className="detail-gallery-col">
              <div className="detail-image-stage">
                <img
                  src={product.image}
                  alt={product.title}
                  width={640}
                  height={640}
                  decoding="async"
                  fetchpriority="high"
                />
              </div>
              <div className="detail-gallery-meta mono">
                <span>Normalized Entity Cache · ID #{product.id}</span>
                <span>Fake Store API</span>
              </div>
            </div>

            <div className="detail-info-col">
              <div className="detail-badges-row">
                <span className="pill-category">
                  {formatCategoryLabel(product.category)}
                </span>
              </div>

              <h1 className="detail-title">{product.title}</h1>

              <div className="detail-price-block">
                <strong className="detail-price mono">
                  {formatPrice(product.price, currency)}
                </strong>
                <span className="detail-tax-note">
                  + 18% GST at checkout · Bulk 5% discount on 5+ items or{' '}
                  {formatPrice(BULK_SUBTOTAL_THRESHOLD, currency)}+
                </span>
              </div>

              <p className="detail-description">{product.description}</p>

              {/* Quantity & Purchase Controls */}
              <div className="detail-purchase-box">
                <div className="detail-qty-row">
                  <span className="qty-label">Quantity</span>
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
                  {qtyAlreadyInCart > 0 && (
                    <span className="in-cart-badge mono">
                      <Check size={13} /> {qtyAlreadyInCart} already in cart
                    </span>
                  )}
                </div>

                <div className="detail-cta-row">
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
                    onClick={handleBuyNow}
                    className="btn-accent-cyan"
                  >
                    <Zap size={16} />
                    <span>Buy Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      dispatch(toggleWishlist(product.id));
                      emitToast({
                        title: isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist',
                        variant: 'info',
                      });
                    }}
                    className={`btn-icon-outline ${isWishlisted ? 'wishlisted' : ''}`}
                    aria-label="Toggle wishlist"
                    title="Save to wishlist"
                  >
                    <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>

              {/* Assurance Pillars */}
              <div className="detail-trust-grid">
                <div className="trust-item">
                  <Truck size={17} />
                  <div>
                    <strong>Free Express Shipping</strong>
                    <span>
                      On orders above {formatPrice(FREE_SHIPPING_THRESHOLD, currency)} or
                      with code FREESHIP
                    </span>
                  </div>
                </div>
                <div className="trust-item">
                  <ShieldCheck size={17} />
                  <div>
                    <strong>Verified Quality Guarantee</strong>
                    <span>Protected checkout &amp; instant digital receipt</span>
                  </div>
                </div>
                <div className="trust-item">
                  <RotateCcw size={17} />
                  <div>
                    <strong>30-Day Hassle-Free Returns</strong>
                    <span>Full coverage on eligible catalog items</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="related-section">
              <div className="section-heading-row">
                <div>
                  <h2>Related Products</h2>
                  <p>Recommended from {formatCategoryLabel(product.category)} via memoized selector</p>
                </div>
                <Link to="/" className="btn-secondary-sm">
                  Explore All
                </Link>
              </div>
              <div className="products-grid">
                {relatedProducts.map((rel) => (
                  <ProductCard
                    key={rel.id}
                    product={rel}
                    quantityInCart={cartQtyMap[rel.id] || 0}
                    isWishlisted={Boolean(wishlistLookup[rel.id])}
                    onQuickView={handleOpenQuickView}
                  />
                ))}
              </div>
            </div>
          )}

          {quickViewProduct && (
            <QuickViewModal
              product={quickViewProduct}
              onClose={handleCloseQuickView}
            />
          )}
        </>
      )}
    </section>
  );
}
