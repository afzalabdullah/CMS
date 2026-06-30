'use client';

import { useState, useEffect } from 'react';

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

interface Blog {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  category: BlogCategory;
  shortDescription: string;
  fullContent: string;
  author: string;
  status: 'DRAFT' | 'PUBLISHED';
  publishDate: string;
}

export default function BlogsAdminPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Editor states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullContent, setFullContent] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBlogsAndCategories();
  }, []);

  const fetchBlogsAndCategories = async () => {
    setLoading(true);
    try {
      const [blogsRes, catsRes] = await Promise.all([
        fetch('/api/blogs?admin=true'),
        fetch('/api/blogs/categories'),
      ]);

      if (!blogsRes.ok || !catsRes.ok) throw new Error('Failed to load news resources');
      
      const blogsData = await blogsRes.json();
      const catsData = await catsRes.json();
      
      setBlogs(blogsData);
      setCategories(catsData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategoryId(categories[0]?.id || '');
    setShortDescription('');
    setFullContent('');
    setAuthor('Editorial Staff');
    setStatus('DRAFT');
    setIsFormOpen(true);
  };

  const handleEdit = (blog: Blog) => {
    setEditingId(blog.id);
    setTitle(blog.title);
    setSlug(blog.slug);
    setCategoryId(blog.categoryId);
    setShortDescription(blog.shortDescription);
    setFullContent(blog.fullContent);
    setAuthor(blog.author);
    setStatus(blog.status);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      title,
      slug,
      categoryId,
      shortDescription,
      fullContent,
      author,
      status,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/blogs/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/blogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save blog post');
      }

      setIsFormOpen(false);
      fetchBlogsAndCategories();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete blog post');
      fetchBlogsAndCategories();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <>
      <style jsx>{`
        .header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .title {
          font-size: 1.75rem;
          color: var(--text);
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-md);
          padding: 32px;
        }

        .table {
          width: 100%;
          border-collapse: collapse;
        }

        .table th, .table td {
          padding: 16px 20px;
          text-align: left;
          border-bottom: 1px solid var(--border);
        }

        .table th {
          background: var(--background-alt);
          color: var(--text);
          font-weight: 600;
        }

        .table td {
          color: var(--text-muted);
        }

        .editor-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 32px;
        }

        .modal-body {
          width: 100%;
          max-width: 750px;
          max-height: 95vh;
          overflow-y: auto;
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-lg);
          padding: 40px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
      `}</style>

      <div className="header-bar">
        <h1 className="title">Blogs & News Manager</h1>
        <button onClick={handleCreateNew} className="btn btn-primary" disabled={categories.length === 0}>
          ➕ Write Blog Post
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {categories.length === 0 && (
        <div style={{ padding: '12px 16px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', color: 'var(--warning)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          ⚠️ Please create at least one Blog Category in the database to start writing articles.
        </div>
      )}

      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--text-dim)' }}>Loading articles...</p>
        ) : blogs.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No articles written yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Blog Title</th>
                <th>Category</th>
                <th>Author</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((blog) => (
                <tr key={blog.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>{blog.title}</td>
                  <td>
                    <span className="badge badge-primary">{blog.category.name}</span>
                  </td>
                  <td>{blog.author}</td>
                  <td>
                    <span className={`badge ${blog.status === 'PUBLISHED' ? 'badge-success' : 'badge-warning'}`}>
                      {blog.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEdit(blog)} className="btn btn-outline btn-sm">Edit</button>
                      <button onClick={() => handleDelete(blog.id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Editor Modal */}
      {isFormOpen && (
        <div className="editor-modal">
          <div className="modal-body animate-fade-in-up">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
              {editingId ? '🔧 Edit Blog Post' : '➕ Write Blog Post'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Blog Title *</label>
                  <input type="text" required className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Textile Updates for Q3" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Slug URL *</label>
                  <input type="text" required className="form-input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="textile-updates-q3" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Category *</label>
                  <select className="form-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Author Name *</label>
                  <input type="text" required className="form-input" value={author} onChange={(e) => setAuthor(e.target.value)} />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Status *</label>
                  <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Short Description *</label>
                <input type="text" required className="form-input" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Brief summary of the article..." />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Full Article Content (HTML markup supported) *</label>
                <textarea required className="form-textarea" style={{ minHeight: '160px' }} value={fullContent} onChange={(e) => setFullContent(e.target.value)} placeholder="<p>Write your article content here...</p>" />
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Saving...' : 'Save Blog Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
