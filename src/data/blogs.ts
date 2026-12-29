import { BlogArticle } from '../types/memory';
import { BLOGS_PART_1 } from './blogsPart1';
import { BLOGS_PART_2 } from './blogsPart2';

export const ALL_BLOG_ARTICLES: BlogArticle[] = [...BLOGS_PART_1, ...BLOGS_PART_2];

export function getBlogBySlug(slug: string): BlogArticle | undefined {
  return ALL_BLOG_ARTICLES.find((article) => article.slug === slug);
}

export function getRelatedBlogs(currentSlug: string, count = 3): BlogArticle[] {
  const idx = ALL_BLOG_ARTICLES.findIndex((a) => a.slug === currentSlug);
  const others = ALL_BLOG_ARTICLES.filter((a) => a.slug !== currentSlug);
  if (idx === -1) return others.slice(0, count);
  return [...others.slice(idx % others.length), ...others.slice(0, idx % others.length)].slice(0, count);
}
