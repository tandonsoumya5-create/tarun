import React, { useState } from 'react';
import { Edit2, Globe, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import {
  deleteBlogPost,
  seedStarterBlogsToFirestore,
  uploadImageWithAuth,
  upsertBlogPost,
} from '../../lib/adminService';
import { BRAND_IMAGES } from '../../lib/defaults';
import { toSlug } from '../../lib/validation';
import type { BlogCategory, BlogPost } from '../../types/insurance';

interface BlogsModuleProps {
  blogs: BlogPost[];
  categories: BlogCategory[];
  onRefresh: () => Promise<void>;
}

export const BlogsModule: React.FC<BlogsModuleProps> = ({
  blogs,
  categories,
  onRefresh,
}) => {
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    categorySlug: 'life-insurance',
    categoryName: 'Life Insurance',
    tagsText: 'Life insurance, Importance of life insurance',
    featuredImage: BRAND_IMAGES.lifePlanning as string,
    imageAlt: '',
    metaTitle: '',
    metaDescription: '',
    authorName: 'Tandon Finance & Insurance Editorial',
    published: true,
    publishedAt: new Date().toISOString().slice(0, 10),
  });

  const openNew = () => {
    setEditing(null);
    setUploadError(null);
    setForm({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      categorySlug: 'life-insurance',
      categoryName: 'Life Insurance',
      tagsText: 'Life insurance',
      featuredImage: BRAND_IMAGES.lifePlanning,
      imageAlt: '',
      metaTitle: '',
      metaDescription: '',
      authorName: 'Tandon Finance & Insurance Editorial',
      published: true,
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setShowEditor(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditing(post);
    setUploadError(null);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      categorySlug: post.categorySlug,
      categoryName: post.categoryName,
      tagsText: (post.tags || []).join(', '),
      featuredImage: post.featuredImage || '',
      imageAlt: post.imageAlt || '',
      metaTitle: post.metaTitle || '',
      metaDescription: post.metaDescription || '',
      authorName: post.authorName,
      published: post.published,
      publishedAt: post.publishedAt || new Date().toISOString().slice(0, 10),
    });
    setShowEditor(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setBusy(true);
    try {
      const url = await uploadImageWithAuth(file);
      setForm((prev) => ({ ...prev, featuredImage: url }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const tags = form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 10);

      await upsertBlogPost({
        id: editing?.id,
        title: form.title,
        slug: form.slug || toSlug(form.title),
        excerpt: form.excerpt,
        content: form.content,
        categorySlug: form.categorySlug,
        categoryName: form.categoryName,
        tags,
        featuredImage: form.featuredImage,
        imageAlt: form.imageAlt || form.title,
        metaTitle: form.metaTitle || form.title,
        metaDescription: form.metaDescription || form.excerpt,
        authorName: form.authorName,
        published: form.published,
        publishedAt: form.publishedAt,
      });
      setShowEditor(false);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublish = async (post: BlogPost) => {
    setBusy(true);
    try {
      await upsertBlogPost({
        id: post.id,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        categorySlug: post.categorySlug,
        categoryName: post.categoryName,
        tags: post.tags,
        featuredImage: post.featuredImage,
        imageAlt: post.imageAlt,
        metaTitle: post.metaTitle,
        metaDescription: post.metaDescription,
        authorName: post.authorName,
        published: !post.published,
        publishedAt: post.publishedAt || new Date().toISOString().slice(0, 10),
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleSeedStarter = async () => {
    setBusy(true);
    try {
      await seedStarterBlogsToFirestore();
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#102B46]">Blog &amp; SEO Articles</h2>
          <p className="text-xs text-slate-500">
            Publish educational articles for Life Insurance and Motor Insurance SEO.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {blogs.length === 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSeedStarter()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D5A84B]" />
              Publish Starter Guides
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87]"
          >
            <Plus className="w-4 h-4" />
            New Article
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Published</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {blogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No Firestore articles saved yet. Click &quot;Publish Starter Guides&quot; or create a new article.
                  </td>
                </tr>
              ) : (
                blogs.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#102B46]">{post.title}</p>
                      <p className="text-xs font-mono text-slate-500">/blog/{post.slug}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{post.categoryName}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleTogglePublish(post)}
                        className={`text-xs font-medium px-2.5 py-1 rounded border ${
                          post.published
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 text-slate-700 border-slate-300'
                        }`}
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500">
                      {post.publishedAt || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Preview"
                          className="p-1.5 border border-slate-200 rounded text-slate-600 hover:text-[#102B46]"
                        >
                          <Globe className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          className="p-1.5 border border-slate-200 rounded text-slate-600 hover:text-[#102B46]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await deleteBlogPost(post.id);
                            await onRefresh();
                          }}
                          className="p-1.5 border border-slate-200 rounded text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showEditor && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-editorial text-xl font-semibold text-[#102B46]">
                {editing ? 'Edit Article' : 'Create Article'}
              </h3>
              <button type="button" onClick={() => setShowEditor(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#102B46] mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: editing ? prev.slug : toSlug(nextTitle),
                    }));
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#102B46] mb-1">URL Slug *</label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: toSlug(e.target.value) })}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#102B46] mb-1">Category</label>
                <select
                  value={form.categorySlug}
                  onChange={(e) => {
                    const found = categories.find((c) => c.slug === e.target.value);
                    setForm({
                      ...form,
                      categorySlug: e.target.value,
                      categoryName:
                        found?.name ||
                        (e.target.value === 'motor-insurance'
                          ? 'Motor Insurance'
                          : 'Life Insurance'),
                    });
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="life-insurance">Life Insurance</option>
                  <option value="motor-insurance">Motor Insurance</option>
                  <option value="coverage-basics">Coverage Basics</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#102B46] mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#102B46] mb-1">Excerpt *</label>
              <textarea
                rows={2}
                required
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#102B46] mb-1">
                Article Content (Markdown headings ##, ### supported) *
              </label>
              <textarea
                rows={7}
                required
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>

            {/* Featured Image & Upload */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-medium text-[#102B46]">Featured Image</label>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Choose built-in brand image"
                    value={form.featuredImage}
                    onChange={(e) => setForm({ ...form, featuredImage: e.target.value })}
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  >
                    <option value="">Custom URL / Upload</option>
                    <option value={BRAND_IMAGES.heroFamily}>Family Protection Hero</option>
                    <option value={BRAND_IMAGES.lifePlanning}>Life Insurance Planning</option>
                    <option value={BRAND_IMAGES.motorCar}>Motor Car</option>
                    <option value={BRAND_IMAGES.motorBike}>Two-Wheeler</option>
                    <option value={BRAND_IMAGES.advisoryOffice}>Advisory Office</option>
                  </select>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded cursor-pointer hover:bg-slate-100">
                    <Upload className="w-3.5 h-3.5" />
                    Upload JPG/PNG/WebP
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              {uploadError && (
                <p className="text-xs text-red-700">
                  {uploadError} (Direct uploads require Node.js server mode; you can also choose a built-in brand image or paste an image URL.)
                </p>
              )}
              <input
                type="text"
                value={form.featuredImage}
                onChange={(e) => setForm({ ...form, featuredImage: e.target.value })}
                placeholder="Image URL or /uploads/..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              />
              <input
                type="text"
                value={form.imageAlt}
                onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
                placeholder="Image Alt Text (SEO)"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#102B46] mb-1">
                  SEO Meta Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={form.metaTitle}
                  onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#102B46] mb-1">
                  SEO Meta Description
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={form.metaDescription}
                  onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-[#102B46] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Publish immediately
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 text-sm font-medium bg-[#102B46] text-white rounded-lg"
                >
                  {busy ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
