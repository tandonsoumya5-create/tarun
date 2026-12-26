import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { fetchBlogCategories, fetchPublishedBlogs } from '../lib/blogService';
import { STARTER_BLOG_CATEGORIES, STARTER_BLOG_POSTS } from '../lib/defaults';
import type { BlogCategory, BlogPost } from '../types/insurance';

export const BlogPage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>(STARTER_BLOG_POSTS as BlogPost[]);
  const [categories, setCategories] = useState<BlogCategory[]>(
    STARTER_BLOG_CATEGORIES as BlogCategory[]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublishedBlogs(), fetchBlogCategories()])
      .then(([loadedPosts, loadedCategories]) => {
        if (!active) return;
        setPosts(loadedPosts);
        setCategories(loadedCategories);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    posts.forEach((p) => (p.tags || []).forEach((t) => tagSet.add(t)));
    return Array.from(tagSet);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === 'all' || post.categorySlug === selectedCategory;
      const matchesTag =
        selectedTag === 'all' || (post.tags || []).includes(selectedTag);
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesTag && matchesSearch;
    });
  }, [posts, searchQuery, selectedCategory, selectedTag]);

  return (
    <>
      <SeoHead
        title="Insurance Knowledge Blog"
        description="Read practical articles on life insurance, term protection, car insurance, two-wheeler insurance, and third-party vs. comprehensive motor coverage."
      />

      <section className="bg-[#E8F2F5]/70 border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#176B87] mb-2">Educational Resources</p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#102B46] mb-3">
              Insurance Guides &amp; Insights
            </h1>
            <p className="text-slate-600 leading-relaxed">
              Clear, accessible articles covering life insurance protection, car insurance, two-wheeler coverage, and policy renewal fundamentals.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search and Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-slate-200 mb-10">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-white text-[#102B46] shadow-sm'
                    : 'text-slate-600 hover:text-[#102B46]'
                }`}
              >
                All Topics
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    selectedCategory === cat.slug
                      ? 'bg-white text-[#102B46] shadow-sm'
                      : 'text-slate-600 hover:text-[#102B46]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                aria-label="Filter by tag"
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-[#102B46]"
              >
                <option value="all">All Keywords</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#176B87]"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="border border-slate-200 rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-slate-100" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 bg-slate-200 rounded w-1/3" />
                    <div className="h-5 bg-slate-200 rounded w-4/5" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-16 border border-slate-200 rounded-xl bg-slate-50">
              <p className="text-[#102B46] font-medium mb-2">No matching articles found</p>
              <p className="text-sm text-slate-600 mb-4">
                Try clearing your search term or selecting a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedTag('all');
                }}
                className="px-4 py-2 text-sm font-medium bg-[#102B46] text-white rounded-lg"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {filteredPosts.map((post) => (
                <article
                  key={post.slug}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <SafeImage
                      src={post.featuredImage}
                      alt={post.imageAlt || post.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={post.categoryName}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-medium text-[#176B87]">{post.categoryName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.publishedAt || '2026'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.authorName}</span>
                      </div>
                      <h2 className="font-editorial text-xl font-semibold text-[#102B46] mb-2 leading-snug">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="hover:text-[#176B87] transition-colors"
                        >
                          {post.title}
                        </Link>
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 truncate">
                        {(post.tags || []).slice(0, 2).join(' · ')}
                      </span>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#102B46] hover:text-[#176B87] shrink-0"
                      >
                        Read
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
