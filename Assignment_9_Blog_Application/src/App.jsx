import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Sparkles,
  BookOpen,
  Video,
  Image as ImageIcon,
  FileCheck2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Navbar from './components/Navbar';
import ApiInspectorDrawer from './components/ApiInspectorDrawer';
import SearchFilterBar from './components/SearchFilterBar';
import BlogCard from './components/BlogCard';
import BlogDetailView from './components/BlogDetailView';
import BlogEditorModal from './components/BlogEditorModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import { LoadingState, ErrorState, EmptyState } from './components/StateBanners';
import {
  fetchAllBlogs,
  fetchBlogById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  subscribeToApiLogs
} from './api/blogApi';
import { MAX_WORD_LIMIT } from './data/seedBlogs';

const LOCAL_BACKUP_KEY = 'pulsepress_crud_blogs_backup_v2';

export default function App() {
  // Core Blog Collection State
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 'live' (JSON Server :3001) | 'offline' (Fallback backup if server not started)
  const [apiMode, setApiMode] = useState('live');
  const [simulateError, setSimulateError] = useState(false);

  // Active Article View (GET /blogs/:id)
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Search, Category, Media, and Sort Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [mediaFilter, setMediaFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Modals (Create / Edit / Delete)
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingBlog, setDeletingBlog] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Live Axios Telemetry Inspector
  const [apiLogs, setApiLogs] = useState([]);
  const [showApiInspector, setShowApiInspector] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState(null);

  const triggerToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Subscribe to Axios Interceptor logs
  useEffect(() => {
    const unsubscribe = subscribeToApiLogs((logEntry) => {
      setApiLogs((prev) => [logEntry, ...prev.slice(0, 29)]);
    });
    return unsubscribe;
  }, []);

  // Load blogs via Axios GET /blogs
  const loadBlogs = useCallback(
    async ({ forceSimulate = simulateError, preferOffline = false } = {}) => {
      setLoading(true);
      setError(null);

      if (preferOffline && !forceSimulate) {
        await new Promise((r) => setTimeout(r, 320));
        const saved = localStorage.getItem(LOCAL_BACKUP_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        setBlogs(parsed);
        setApiMode('offline');
        setLoading(false);
        return;
      }

      try {
        const data = await fetchAllBlogs({ simulateError: forceSimulate });
        const sorted = Array.isArray(data) ? data : [];
        setBlogs(sorted);
        localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(sorted));
        setApiMode('live');
      } catch (err) {
        const message =
          err.isSimulated
            ? err.message
            : `Failed to fetch blogs from JSON Server (http://localhost:3001/blogs): ${
                err.message || 'Network Error'
              }`;
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [simulateError]
  );

  useEffect(() => {
    loadBlogs({ forceSimulate: false });
  }, []); // Initial mount

  // Toggle Simulated API Error for evaluation
  const handleToggleSimulateError = () => {
    const nextSim = !simulateError;
    setSimulateError(nextSim);
    setSelectedBlog(null);
    loadBlogs({ forceSimulate: nextSim });
  };

  // Switch to Offline Backup Store if JSON Server isn't running
  const handleUseOfflineFallback = () => {
    setSimulateError(false);
    loadBlogs({ forceSimulate: false, preferOffline: true });
    triggerToast(
      'Switched to Offline Backup Store. CRUD operations will persist locally until JSON Server is started.',
      'info'
    );
  };

  // READ ONE: Open full blog reader (GET /blogs/:id)
  const handleSelectBlog = async (blog) => {
    if (simulateError) {
      loadBlogs({ forceSimulate: true });
      return;
    }

    if (apiMode === 'live') {
      setDetailLoading(true);
      try {
        const freshBlog = await fetchBlogById(blog.id);
        setSelectedBlog(freshBlog);
      } catch {
        setSelectedBlog(blog);
      } finally {
        setDetailLoading(false);
      }
    } else {
      setSelectedBlog(blog);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // CREATE (POST /blogs) & UPDATE (PUT /blogs/:id)
  const handleSaveBlog = async (blogPayload, isEditMode) => {
    setIsSaving(true);
    try {
      if (apiMode === 'live' || simulateError) {
        if (isEditMode) {
          const updated = await updateBlogPost(blogPayload.id, blogPayload, {
            simulateError
          });
          setBlogs((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
          if (selectedBlog?.id === updated.id) {
            setSelectedBlog(updated);
          }
          triggerToast(
            `Updated "${updated.title}" via PUT /blogs/${updated.id} (${updated.wordCount}/${MAX_WORD_LIMIT} words)`
          );
        } else {
          const created = await createBlogPost(blogPayload, { simulateError });
          setBlogs((prev) => [created, ...prev]);
          triggerToast(
            `Published "${created.title}" via POST /blogs (${created.wordCount}/${MAX_WORD_LIMIT} words)`
          );
        }
      } else {
        // Offline Backup Mode
        await new Promise((r) => setTimeout(r, 250));
        if (isEditMode) {
          const next = blogs.map((b) =>
            b.id === blogPayload.id ? blogPayload : b
          );
          setBlogs(next);
          localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(next));
          if (selectedBlog?.id === blogPayload.id) {
            setSelectedBlog(blogPayload);
          }
          triggerToast(`Updated "${blogPayload.title}" in backup store.`);
        } else {
          const next = [blogPayload, ...blogs];
          setBlogs(next);
          localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(next));
          triggerToast(`Published "${blogPayload.title}" in backup store.`);
        }
      }
      setIsEditorOpen(false);
      setEditingBlog(null);
    } catch (err) {
      setError(
        err.message ||
          'Axios request failed while saving the blog post. Check JSON Server status.'
      );
      setIsEditorOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  // DELETE (DELETE /blogs/:id)
  const handleConfirmDelete = async (blogId) => {
    setIsDeleting(true);
    const targetTitle = deletingBlog?.title || blogId;
    try {
      if (apiMode === 'live' || simulateError) {
        await deleteBlogPost(blogId, { simulateError });
      } else {
        await new Promise((r) => setTimeout(r, 220));
      }

      const updatedList = blogs.filter((b) => b.id !== blogId);
      setBlogs(updatedList);
      localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(updatedList));

      if (selectedBlog?.id === blogId) {
        setSelectedBlog(null);
      }
      setDeletingBlog(null);
      triggerToast(`Deleted "${targetTitle}" via DELETE /blogs/${blogId}`);
    } catch (err) {
      setDeletingBlog(null);
      setError(
        err.message || `Failed to delete blog ${blogId} via Axios DELETE.`
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered and sorted blogs
  const filteredBlogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return blogs
      .filter((blog) => {
        // Category filter
        if (selectedCategory !== 'All' && blog.category !== selectedCategory) {
          return false;
        }

        // Media type filter
        if (mediaFilter === 'video' && !(blog.videoUrl && blog.videoUrl.trim())) {
          return false;
        }
        if (
          mediaFilter === 'gallery' &&
          !(Array.isArray(blog.galleryImages) && blog.galleryImages.length > 0)
        ) {
          return false;
        }

        // Keyword search across title, excerpt, content, author, category, and tags
        if (query) {
          const inTitle = blog.title?.toLowerCase().includes(query);
          const inExcerpt = blog.excerpt?.toLowerCase().includes(query);
          const inContent = blog.content?.toLowerCase().includes(query);
          const inAuthor = blog.author?.name?.toLowerCase().includes(query);
          const inCategory = blog.category?.toLowerCase().includes(query);
          const inTags = Array.isArray(blog.tags)
            ? blog.tags.some((t) => t.toLowerCase().includes(query))
            : false;

          return (
            inTitle ||
            inExcerpt ||
            inContent ||
            inAuthor ||
            inCategory ||
            inTags
          );
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
        if (sortBy === 'oldest') {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }
        if (sortBy === 'words-desc') {
          return (b.wordCount || 0) - (a.wordCount || 0);
        }
        if (sortBy === 'words-asc') {
          return (a.wordCount || 0) - (b.wordCount || 0);
        }
        return 0;
      });
  }, [blogs, searchQuery, selectedCategory, mediaFilter, sortBy]);

  // Metrics summary
  const stats = useMemo(() => {
    const withVideo = blogs.filter((b) => b.videoUrl && b.videoUrl.trim()).length;
    const totalImages = blogs.reduce(
      (acc, b) =>
        acc +
        (b.coverImage ? 1 : 0) +
        (Array.isArray(b.galleryImages) ? b.galleryImages.length : 0),
      0
    );
    const avgWords =
      blogs.length > 0
        ? Math.round(
            blogs.reduce((acc, b) => acc + (b.wordCount || 0), 0) / blogs.length
          )
        : 0;
    return { withVideo, totalImages, avgWords };
  }, [blogs]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setMediaFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="app-shell">
      {/* Top Sticky Navbar */}
      <Navbar
        totalBlogs={blogs.length}
        apiMode={apiMode}
        simulateError={simulateError}
        onToggleSimulateError={handleToggleSimulateError}
        onOpenCreate={() => {
          setEditingBlog(null);
          setIsEditorOpen(true);
        }}
        onRefresh={() => loadBlogs({ forceSimulate: simulateError })}
        isRefreshing={loading}
        apiLogsCount={apiLogs.length}
        showApiInspector={showApiInspector}
        onToggleApiInspector={() => setShowApiInspector((prev) => !prev)}
        onResetView={() => setSelectedBlog(null)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className={`toast-banner toast-${toast.type}`} role="status">
          {toast.type === 'info' ? (
            <AlertCircle size={17} />
          ) : (
            <CheckCircle2 size={17} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Content Container */}
      <main className="main-container">
        {/* Live Axios Telemetry Inspector Drawer */}
        <ApiInspectorDrawer
          isOpen={showApiInspector}
          onClose={() => setShowApiInspector(false)}
          logs={apiLogs}
          onClearLogs={() => setApiLogs([])}
          apiMode={apiMode}
        />

        {/* If a blog post is selected, render Full Article Reader View */}
        {detailLoading ? (
          <LoadingState message="Loading full article details via GET /blogs/:id..." />
        ) : selectedBlog ? (
          <BlogDetailView
            blog={selectedBlog}
            onBack={() => setSelectedBlog(null)}
            onEdit={(blog) => {
              setEditingBlog(blog);
              setIsEditorOpen(true);
            }}
            onDelete={(blog) => setDeletingBlog(blog)}
          />
        ) : (
          <>
            {/* Editorial Studio Hero Banner */}
            <section className="hero-banner">
              <div className="hero-text-col">
                <div className="hero-eyebrow">
                  <Sparkles size={14} />
                  <span>ASSIGNMENT 9 &bull; REACT CRUD + AXIOS + JSON SERVER</span>
                </div>
                <h1 className="hero-title">
                  Engineering Stories with Rich Text, Image Galleries &amp; Video
                </h1>
                <p className="hero-subtitle">
                  Create, read, update, and delete multimedia blog posts backed by{' '}
                  <code>db.json</code> and Axios REST endpoints, with strict{' '}
                  <strong>1,000-word limit validation</strong> and real-time keyword
                  filtering.
                </p>
              </div>

              {/* Telemetry Summary Cards */}
              <div className="hero-stats-grid">
                <div className="hero-stat-card">
                  <BookOpen size={18} className="stat-icon-indigo" />
                  <div>
                    <div className="stat-val">{blogs.length}</div>
                    <div className="stat-lbl">Published Blogs</div>
                  </div>
                </div>
                <div className="hero-stat-card">
                  <Video size={18} className="stat-icon-cyan" />
                  <div>
                    <div className="stat-val">{stats.withVideo}</div>
                    <div className="stat-lbl">Video Streams</div>
                  </div>
                </div>
                <div className="hero-stat-card">
                  <ImageIcon size={18} className="stat-icon-emerald" />
                  <div>
                    <div className="stat-val">{stats.totalImages}</div>
                    <div className="stat-lbl">Gallery Images</div>
                  </div>
                </div>
                <div className="hero-stat-card">
                  <FileCheck2 size={18} className="stat-icon-amber" />
                  <div>
                    <div className="stat-val">
                      {stats.avgWords} <small>/ {MAX_WORD_LIMIT}w</small>
                    </div>
                    <div className="stat-lbl">Avg. Word Count</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Search & Filter Bar */}
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              mediaFilter={mediaFilter}
              onMediaFilterChange={setMediaFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              filteredCount={filteredBlogs.length}
              totalCount={blogs.length}
              onResetFilters={handleResetFilters}
            />

            {/* Primary Content Area: Loading / Error / Empty / Grid */}
            {loading ? (
              <LoadingState />
            ) : error ? (
              <ErrorState
                error={error}
                simulateError={simulateError}
                onRetry={() => loadBlogs({ forceSimulate: simulateError })}
                onDisableSimulateError={() => {
                  setSimulateError(false);
                  loadBlogs({ forceSimulate: false });
                }}
                onUseOfflineFallback={handleUseOfflineFallback}
              />
            ) : filteredBlogs.length === 0 ? (
              <EmptyState
                hasSearchOrFilter={
                  searchQuery.trim() !== '' ||
                  selectedCategory !== 'All' ||
                  mediaFilter !== 'all'
                }
                searchQuery={searchQuery}
                selectedCategory={selectedCategory}
                onResetFilters={handleResetFilters}
                onOpenCreate={() => {
                  setEditingBlog(null);
                  setIsEditorOpen(true);
                }}
              />
            ) : (
              <section className="blog-grid" aria-label="Blog articles">
                {filteredBlogs.map((blog) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    searchQuery={searchQuery}
                    onSelectBlog={handleSelectBlog}
                    onEditBlog={(b) => {
                      setEditingBlog(b);
                      setIsEditorOpen(true);
                    }}
                    onDeleteBlog={(b) => setDeletingBlog(b)}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      {/* Create / Edit Blog Modal */}
      <BlogEditorModal
        isOpen={isEditorOpen}
        editingBlog={editingBlog}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingBlog(null);
        }}
        onSave={handleSaveBlog}
        isSaving={isSaving}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        blog={deletingBlog}
        onClose={() => setDeletingBlog(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
