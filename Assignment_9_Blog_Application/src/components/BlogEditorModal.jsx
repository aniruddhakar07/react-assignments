import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Plus,
  Trash2,
  Image as ImageIcon,
  Video,
  FileText,
  AlertOctagon,
  CheckCircle2,
  Sparkles,
  Scissors,
  User
} from 'lucide-react';
import {
  MAX_WORD_LIMIT,
  CATEGORIES,
  COVER_IMAGE_PRESETS,
  GALLERY_IMAGE_PRESETS,
  VIDEO_PRESETS,
  AUTHOR_PRESETS,
  countWords,
  estimateReadingTime,
  parseVideoSource
} from '../data/seedBlogs';

const SAMPLE_PARAGRAPH_BLOCK = `\n\n## Runtime Telemetry & Edge Caching\n\nModern distributed systems rely on deterministic observability pipelines to surface tail-latency anomalies before end users experience degradation. By correlating browser PerformanceObserver metrics with upstream trace spans, engineering teams isolate bottlenecks across CDN edges, API gateways, and database read replicas with millisecond precision. Automated canary analysis continuously compares baseline error budgets against incoming release metrics.`;

export default function BlogEditorModal({
  isOpen,
  editingBlog,
  onClose,
  onSave,
  isSaving
}) {
  const isEditMode = Boolean(editingBlog?.id);

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('React & Frontend');
  const [authorName, setAuthorName] = useState(AUTHOR_PRESETS[0].name);
  const [authorRole, setAuthorRole] = useState(AUTHOR_PRESETS[0].role);
  const [authorAvatar, setAuthorAvatar] = useState(AUTHOR_PRESETS[0].avatar);
  const [coverImage, setCoverImage] = useState(COVER_IMAGE_PRESETS[0].url);
  const [galleryImages, setGalleryImages] = useState([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoCaption, setVideoCaption] = useState('');
  const [tagsInput, setTagsInput] = useState('React 19, REST API, Architecture');
  const [content, setContent] = useState('');
  const [featured, setFeatured] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setValidationError('');

    if (editingBlog) {
      setTitle(editingBlog.title || '');
      setExcerpt(editingBlog.excerpt || '');
      setCategory(editingBlog.category || 'React & Frontend');
      setAuthorName(editingBlog.author?.name || AUTHOR_PRESETS[0].name);
      setAuthorRole(editingBlog.author?.role || AUTHOR_PRESETS[0].role);
      setAuthorAvatar(editingBlog.author?.avatar || AUTHOR_PRESETS[0].avatar);
      setCoverImage(editingBlog.coverImage || COVER_IMAGE_PRESETS[0].url);
      setGalleryImages(
        Array.isArray(editingBlog.galleryImages)
          ? editingBlog.galleryImages.map((img) => ({
              url: img.url || '',
              caption: img.caption || ''
            }))
          : []
      );
      setVideoUrl(editingBlog.videoUrl || '');
      setVideoCaption(editingBlog.videoCaption || '');
      setTagsInput(
        Array.isArray(editingBlog.tags) ? editingBlog.tags.join(', ') : ''
      );
      setContent(editingBlog.content || '');
      setFeatured(Boolean(editingBlog.featured));
    } else {
      setTitle('');
      setExcerpt('');
      setCategory('React & Frontend');
      setAuthorName('');
      setAuthorRole('');
      setAuthorAvatar('');
      setCoverImage('');
      setGalleryImages([]);
      setVideoUrl('');
      setVideoCaption('');
      setTagsInput('');
      setContent('');
      setFeatured(false);
    }
  }, [isOpen, editingBlog]);

  if (!isOpen) return null;

  const currentWordCount = countWords(content);
  const wordsRemaining = MAX_WORD_LIMIT - currentWordCount;
  const isOverWordLimit = currentWordCount > MAX_WORD_LIMIT;
  const isNearWordLimit =
    currentWordCount >= 800 && currentWordCount <= MAX_WORD_LIMIT;
  const wordBarPercentage = Math.min(
    100,
    Math.round((currentWordCount / MAX_WORD_LIMIT) * 100)
  );
  const readingTimeMinutes = estimateReadingTime(currentWordCount);
  const previewVideo = parseVideoSource(videoUrl);

  // Handlers for gallery images
  const handleAddGalleryItem = (preset = null) => {
    setGalleryImages((prev) => [
      ...prev,
      {
        url: preset?.url || '',
        caption: preset?.caption || ''
      }
    ]);
  };

  const handleUpdateGalleryItem = (index, field, value) => {
    setGalleryImages((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveGalleryItem = (index) => {
    setGalleryImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Word limit testing helpers
  const handleAppendSampleParagraph = () => {
    setContent((prev) => `${prev.trim()}${SAMPLE_PARAGRAPH_BLOCK}`);
    setValidationError('');
  };

  const handleSimulateOver1000Words = () => {
    const unitParagraph =
      'Modern distributed React applications synchronize state across RESTful endpoints using Axios interceptors, deterministic error handling, and responsive media containers. ';
    // 20 words per sentence * 53 = 1060 words
    const generated = `## Stress-Testing the 1,000-Word Content Limit\n\n${unitParagraph.repeat(
      53
    )}`;
    setContent(generated.trim());
    setValidationError(
      `Maximum content limit exceeded! Your post has ${countWords(
        generated
      )} words, which exceeds the strict ${MAX_WORD_LIMIT}-word limit.`
    );
  };

  const handleTrimTo1000Words = () => {
    const words = content.trim().split(/\s+/).filter(Boolean);
    if (words.length > MAX_WORD_LIMIT) {
      const trimmed = words.slice(0, MAX_WORD_LIMIT).join(' ');
      setContent(trimmed);
      setValidationError('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!title.trim()) {
      setValidationError('Please enter a blog post title.');
      return;
    }
    if (!excerpt.trim()) {
      setValidationError('Please enter a short summary/excerpt for the blog card.');
      return;
    }
    if (currentWordCount === 0) {
      setValidationError('Blog content cannot be empty.');
      return;
    }
    if (currentWordCount > MAX_WORD_LIMIT) {
      setValidationError(
        `Cannot publish: Blog content contains ${currentWordCount} words, exceeding the maximum allowed ${MAX_WORD_LIMIT} words by ${
          currentWordCount - MAX_WORD_LIMIT
        } words. Please trim the content first.`
      );
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const cleanedGallery = galleryImages
      .map((img) => ({
        url: (img.url || '').trim(),
        caption: (img.caption || '').trim()
      }))
      .filter((img) => img.url !== '');

    const nowIso = new Date().toISOString();

    const blogPayload = {
      ...(isEditMode ? { id: editingBlog.id } : { id: `blog-${Date.now()}` }),
      title: title.trim(),
      excerpt: excerpt.trim(),
      category,
      author: {
        name: authorName.trim() || 'Editorial Team',
        role: authorRole.trim() || 'Technical Contributor',
        avatar:
          authorAvatar.trim() ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80'
      },
      coverImage:
        coverImage.trim() ||
        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80',
      galleryImages: cleanedGallery,
      videoUrl: videoUrl.trim(),
      videoCaption: videoCaption.trim(),
      tags: parsedTags.length > 0 ? parsedTags : ['Engineering'],
      content: content.trim(),
      wordCount: currentWordCount,
      readingTime: readingTimeMinutes,
      featured,
      createdAt: editingBlog?.createdAt || nowIso,
      updatedAt: nowIso
    };

    onSave(blogPayload, isEditMode);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="editor-modal-card">
        {/* Modal Header */}
        <header className="editor-modal-header">
          <div>
            <div className="editor-mode-pill">
              {isEditMode ? (
                <>
                  <span className="http-method method-put">PUT</span>
                  <span>/blogs/{editingBlog.id} &mdash; Update Existing Blog</span>
                </>
              ) : (
                <>
                  <span className="http-method method-post">POST</span>
                  <span>/blogs &mdash; Create New Blog Post</span>
                </>
              )}
            </div>
            <h2 className="editor-modal-title">
              {isEditMode ? 'Edit Blog Post' : 'Publish New Blog Post'}
            </h2>
          </div>

          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label="Close editor"
          >
            <X size={18} />
          </button>
        </header>

        {/* Sticky Live 1,000-Word Budget Status Bar */}
        <div
          className={`word-budget-banner ${
            isOverWordLimit
              ? 'budget-danger'
              : isNearWordLimit
              ? 'budget-warning'
              : 'budget-safe'
          }`}
        >
          <div className="budget-top-row">
            <div className="budget-status-text">
              {isOverWordLimit ? (
                <>
                  <AlertOctagon size={16} />
                  <span>
                    <strong>Word Limit Exceeded!</strong> ({currentWordCount} /{' '}
                    {MAX_WORD_LIMIT} words &mdash; {Math.abs(wordsRemaining)} words over
                    limit)
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>
                    <strong>Word Count Meter:</strong> {currentWordCount} /{' '}
                    {MAX_WORD_LIMIT} words ({wordsRemaining} words remaining &bull; ~
                    {readingTimeMinutes} min read)
                  </span>
                </>
              )}
            </div>

            <div className="budget-test-buttons">
              <button
                type="button"
                className="btn-xs-tool"
                onClick={handleAppendSampleParagraph}
                title="Append a sample 60-word engineering paragraph"
              >
                <Sparkles size={12} />
                <span>+ Sample Paragraph</span>
              </button>
              <button
                type="button"
                className="btn-xs-tool btn-xs-warn"
                onClick={handleSimulateOver1000Words}
                title="Fill 1,060 words to test the 1,000-word limit validation blocker"
              >
                <FileText size={12} />
                <span>Test &gt;1000 Word Limit</span>
              </button>
              {isOverWordLimit && (
                <button
                  type="button"
                  className="btn-xs-tool btn-xs-fix"
                  onClick={handleTrimTo1000Words}
                >
                  <Scissors size={12} />
                  <span>Auto-Trim to 1,000 Words</span>
                </button>
              )}
            </div>
          </div>

          <div className="budget-progress-track">
            <div
              className="budget-progress-fill"
              style={{ width: `${wordBarPercentage}%` }}
            />
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="editor-form-body">
          {validationError && (
            <div className="editor-validation-alert" role="alert">
              <AlertOctagon size={18} />
              <span>{validationError}</span>
            </div>
          )}

          {/* Section 1: Core Article Metadata */}
          <div className="form-grid-2">
            <div className="form-group span-2">
              <label htmlFor="blog-title">Blog Title *</label>
              <input
                id="blog-title"
                type="text"
                className="form-input"
                placeholder="e.g., Designing Resilient Micro-Frontends with React 19"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group span-2">
              <label htmlFor="blog-excerpt">Article Subtitle / Excerpt *</label>
              <input
                id="blog-excerpt"
                type="text"
                className="form-input"
                placeholder="A concise 1-2 sentence hook summarizing the article..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="blog-category">Category</label>
              <select
                id="blog-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="blog-tags">Tags (comma-separated)</label>
              <input
                id="blog-tags"
                type="text"
                className="form-input"
                placeholder="React 19, Axios, REST API, Architecture"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          {/* Section 2: Blog Content (Max 1,000 Words) */}
          <div className="form-group">
            <div className="label-with-meta">
              <label htmlFor="blog-content">
                Article Body Content * (Supports Markdown headings <code>##</code>, lists{' '}
                <code>-</code>, and code blocks)
              </label>
              <span
                className={`word-counter-pill ${
                  isOverWordLimit ? 'pill-danger' : ''
                }`}
              >
                {currentWordCount} / {MAX_WORD_LIMIT} words ({content.length} chars)
              </span>
            </div>
            <textarea
              id="blog-content"
              rows={10}
              className={`form-textarea ${
                isOverWordLimit ? 'textarea-error' : ''
              }`}
              placeholder="Write your blog content here (maximum 1,000 words)..."
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (validationError) setValidationError('');
              }}
              required
            />
          </div>

          {/* Section 3: Multimedia — Cover Image & Gallery Images */}
          <div className="media-editor-panel">
            <div className="panel-section-title">
              <ImageIcon size={16} className="text-accent" />
              <span>Image Assets (Cover Banner &amp; Multi-Image Gallery)</span>
            </div>

            <div className="form-group">
              <label htmlFor="blog-cover">Cover Image URL</label>
              <div className="input-with-preview">
                <input
                  id="blog-cover"
                  type="url"
                  className="form-input"
                  placeholder="https://images.unsplash.com/..."
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                />
                {coverImage && (
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="mini-img-preview"
                  />
                )}
              </div>
              <div className="preset-pills-row">
                <span className="preset-label">Quick Presets:</span>
                {COVER_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`preset-chip ${
                      coverImage === preset.url ? 'active' : ''
                    }`}
                    onClick={() => setCoverImage(preset.url)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Inline / Gallery Images */}
            <div className="gallery-editor-block">
              <div className="gallery-editor-header">
                <label>Inline Gallery Images ({galleryImages.length})</label>
                <div className="preset-pills-row">
                  <button
                    type="button"
                    className="btn-xs-outline"
                    onClick={() => handleAddGalleryItem()}
                  >
                    <Plus size={13} />
                    <span>Add Blank Image Slot</span>
                  </button>
                  {GALLERY_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className="preset-chip"
                      onClick={() => handleAddGalleryItem(preset)}
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {galleryImages.map((img, index) => (
                <div key={index} className="gallery-item-row">
                  <input
                    type="url"
                    className="form-input"
                    placeholder="Image URL (https://...)"
                    value={img.url}
                    onChange={(e) =>
                      handleUpdateGalleryItem(index, 'url', e.target.value)
                    }
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Image caption / technical description"
                    value={img.caption}
                    onChange={(e) =>
                      handleUpdateGalleryItem(index, 'caption', e.target.value)
                    }
                  />
                  {img.url && (
                    <img
                      src={img.url}
                      alt="Gallery thumb"
                      className="mini-img-preview"
                    />
                  )}
                  <button
                    type="button"
                    className="btn-remove-row"
                    onClick={() => handleRemoveGalleryItem(index)}
                    title="Remove image"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Multimedia — Video Stream / Embed */}
          <div className="media-editor-panel">
            <div className="panel-section-title">
              <Video size={16} className="text-accent" />
              <span>Embedded Video (HTML5 MP4/WebM or YouTube/Vimeo URL)</span>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="blog-video-url">Video URL (Optional)</label>
                <input
                  id="blog-video-url"
                  type="url"
                  className="form-input"
                  placeholder="https://.../sample.mp4 or https://www.youtube.com/watch?v=..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="blog-video-caption">Video Caption</label>
                <input
                  id="blog-video-caption"
                  type="text"
                  className="form-input"
                  placeholder="Walkthrough description for the video player..."
                  value={videoCaption}
                  onChange={(e) => setVideoCaption(e.target.value)}
                />
              </div>
            </div>

            <div className="preset-pills-row">
              <span className="preset-label">Sample Video Presets:</span>
              {VIDEO_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className={`preset-chip ${
                    videoUrl === preset.url ? 'active' : ''
                  }`}
                  onClick={() => {
                    setVideoUrl(preset.url);
                    setVideoCaption(preset.caption);
                  }}
                >
                  {preset.label}
                </button>
              ))}
              {videoUrl && (
                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setVideoUrl('');
                    setVideoCaption('');
                  }}
                >
                  Clear Video
                </button>
              )}
            </div>

            {previewVideo.type !== 'none' && (
              <div className="editor-video-preview">
                {previewVideo.type === 'iframe' ? (
                  <iframe
                    src={previewVideo.src}
                    title="Editor video preview"
                    className="editor-preview-iframe"
                    allowFullScreen
                  />
                ) : (
                  <video
                    controls
                    preload="metadata"
                    className="editor-preview-html5"
                    src={previewVideo.src}
                  />
                )}
              </div>
            )}
          </div>

          {/* Section 5: Author Details & Featured Flag */}
          <div className="media-editor-panel">
            <div className="panel-section-title">
              <User size={16} className="text-accent" />
              <span>Author Attribution</span>
            </div>

            <div className="preset-pills-row" style={{ marginBottom: '0.75rem' }}>
              <span className="preset-label">Quick Author Profiles:</span>
              {AUTHOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  className={`preset-chip ${
                    authorName === preset.name ? 'active' : ''
                  }`}
                  onClick={() => {
                    setAuthorName(preset.name);
                    setAuthorRole(preset.role);
                    setAuthorAvatar(preset.avatar);
                  }}
                >
                  {preset.name}
                </button>
              ))}
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label htmlFor="author-name">Author Name</label>
                <input
                  id="author-name"
                  type="text"
                  className="form-input"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="author-role">Author Role</label>
                <input
                  id="author-role"
                  type="text"
                  className="form-input"
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="author-avatar">Author Avatar URL</label>
                <input
                  id="author-avatar"
                  type="url"
                  className="form-input"
                  value={authorAvatar}
                  onChange={(e) => setAuthorAvatar(e.target.value)}
                />
              </div>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Pin as Featured Editorial Story</span>
            </label>
          </div>

          {/* Modal Footer Actions */}
          <footer className="editor-modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary-cta"
              disabled={isSaving || isOverWordLimit}
              title={
                isOverWordLimit
                  ? 'Trim content to 1,000 words or fewer to enable saving'
                  : 'Save blog post via Axios'
              }
            >
              <Save size={16} />
              <span>
                {isSaving
                  ? 'Saving via Axios...'
                  : isOverWordLimit
                  ? `Exceeds ${MAX_WORD_LIMIT}-Word Limit`
                  : isEditMode
                  ? 'Save Changes (PUT)'
                  : 'Publish Blog Post (POST)'}
              </span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
