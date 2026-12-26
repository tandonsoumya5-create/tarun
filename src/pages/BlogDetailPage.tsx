import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { fetchBlogBySlug, fetchPublishedBlogs } from '../lib/blogService';
import type { BlogPost } from '../types/insurance';

function renderMarkdownBlocks(content: string): React.ReactNode[] {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyBase: number) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`list-${keyBase}`} className="list-disc pl-6 space-y-2 text-slate-700 my-4">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }
    if (line.startsWith('## ')) {
      flushList(index);
      blocks.push(
        <h2
          key={`h2-${index}`}
          className="font-editorial text-2xl font-semibold text-[#102B46] mt-8 mb-3"
        >
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith('### ')) {
      flushList(index);
      blocks.push(
        <h3 key={`h3-${index}`} className="text-lg font-semibold text-[#102B46] mt-6 mb-2">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith('- ') || /^\d+\.\s/.test(line)) {
      listItems.push(line.replace(/^(-|\d+\.)\s+/, '').replace(/\*\*/g, ''));
    } else {
      flushList(index);
      blocks.push(
        <p key={`p-${index}`} className="text-slate-700 leading-[1.75] my-3">
          {line.replace(/\*\*/g, '')}
        </p>
      );
    }
  });
  flushList(lines.length);
  return blocks;
}

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    Promise.all([fetchBlogBySlug(slug), fetchPublishedBlogs()])
      .then(([found, allPosts]) => {
        if (!active) return;
        setPost(found);
        setRelated(allPosts.filter((p) => p.slug !== slug).slice(0, 2));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 animate-pulse space-y-4">
        <div className="h-4 bg-slate-200 rounded w-1/4" />
        <div className="h-10 bg-slate-200 rounded w-3/4" />
        <div className="aspect-[16/9] bg-slate-100 rounded-xl" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-semibold text-[#102B46] mb-3">
          Article Not Found
        </h1>
        <p className="text-slate-600 mb-6">
          The requested article may have been unpublished or moved.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={post.metaTitle || post.title}
        description={post.metaDescription || post.excerpt}
        type="article"
        image={post.featuredImage}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.metaDescription || post.excerpt,
          author: { '@type': 'Organization', name: post.authorName },
          datePublished: post.publishedAt || '2026-03-01',
        }}
      />

      <article className="py-12 lg:py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#176B87] hover:text-[#102B46] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Insurance Articles
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
            <span className="font-medium text-[#176B87]">{post.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{post.publishedAt || '2026'}</span>
            <span aria-hidden="true">·</span>
            <span>{post.authorName}</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#102B46] leading-tight [text-wrap:balance] mb-5">
            {post.title}
          </h1>

          <p className="text-lg text-slate-600 leading-relaxed mb-8">{post.excerpt}</p>

          {post.featuredImage && (
            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 mb-10">
              <SafeImage
                src={post.featuredImage}
                alt={post.imageAlt || post.title}
                className="w-full h-full object-cover"
                fallbackLabel={post.categoryName}
              />
            </div>
          )}

          <div className="text-base">{renderMarkdownBlocks(post.content)}</div>

          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 pt-6 border-t border-slate-200 text-xs text-slate-500">
              <span className="font-medium text-[#102B46] mr-2">Topics:</span>
              {post.tags.join(' · ')}
            </div>
          )}

          {/* Contextual Service CTA */}
          <div className="mt-12 p-7 rounded-xl bg-[#E8F2F5] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#102B46] mb-1">
                Need guidance on {post.categoryName}?
              </h2>
              <p className="text-sm text-slate-600">
                Submit a quick enquiry and receive tailored assistance.
              </p>
            </div>
            <Link
              to={post.categorySlug === 'motor-insurance' ? '/motor-insurance' : '/life-insurance'}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors whitespace-nowrap shrink-0"
            >
              Request Consultation
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="py-12 bg-[#F8FAFC] border-t border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#102B46] mb-6">
              Related Articles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/blog/${rel.slug}`}
                  className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#176B87] transition-colors"
                >
                  <p className="text-xs font-medium text-[#176B87] mb-1.5">
                    {rel.categoryName} · {rel.publishedAt || '2026'}
                  </p>
                  <h3 className="font-editorial text-lg font-semibold text-[#102B46] mb-2">
                    {rel.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2">{rel.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
