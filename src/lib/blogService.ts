import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { STARTER_BLOG_CATEGORIES, STARTER_BLOG_POSTS } from './defaults';
import type { BlogCategory, BlogPost } from '../types/insurance';

export async function fetchPublishedBlogs(): Promise<BlogPost[]> {
  try {
    const q = query(
      collection(db, 'blogs'),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogPost);
      return posts.sort((a, b) =>
        (b.publishedAt || '').localeCompare(a.publishedAt || '')
      );
    }
  } catch {
    // Graceful fallback to educational starter guides if Firestore blogs collection is empty
  }
  return STARTER_BLOG_POSTS as BlogPost[];
}

export async function fetchBlogBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const q = query(
      collection(db, 'blogs'),
      where('published', '==', true),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const d = snap.docs[0];
      return { id: d.id, ...d.data() } as BlogPost;
    }
  } catch {
    // Fallback check below
  }
  const starter = STARTER_BLOG_POSTS.find((p) => p.slug === slug);
  return starter ? (starter as BlogPost) : null;
}

export async function fetchBlogCategories(): Promise<BlogCategory[]> {
  try {
    const snap = await getDocs(query(collection(db, 'blogCategories'), limit(30)));
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogCategory);
    }
  } catch {
    // Fallback to starter categories
  }
  return STARTER_BLOG_CATEGORIES as BlogCategory[];
}
