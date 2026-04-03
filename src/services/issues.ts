import { Issue } from '../types/issues';

type WordPressPost = {
  id: number;
  date: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
};

const BASE_URL = 'https://www.southerncultureonthefly.com';
const API_URL = `${BASE_URL}/wp-json/wp/v2/posts?per_page=100&_fields=id,date,link,title,excerpt`;

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export async function fetchIssues(): Promise<Issue[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Unable to load issues (status ${response.status}).`);
  }

  const posts = (await response.json()) as WordPressPost[];

  return posts
    .map((post) => ({
      id: post.id,
      title: stripHtml(post.title.rendered),
      excerpt: stripHtml(post.excerpt.rendered),
      url: post.link,
      publishedAt: post.date,
    }))
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
}
