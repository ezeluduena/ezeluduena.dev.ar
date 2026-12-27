import ellipsize from 'ellipsize';
import { Feed } from 'feed';
import frontmatter from 'front-matter';
import fs from 'fs/promises';
import markdownToTxt from 'markdown-to-txt';
import path from 'path';
import readingTime from 'reading-time';
import { getSiteUrl } from '~/utils/env';

export type BlogLocale = 'en' | 'es';

export type BlogPost = {
  id: string;
  title: string;
  date: string;
  description: string;
  comment_section_title: string;
  readingTimeMins: number;
  coverUrl?: string;
  shareImageUrl?: string;
  excerpt: string;
  source: string;
};

export type BlogPostRef = Omit<BlogPost, 'source'>;

type Frontmatter = {
  title: string;
  date: string;
  description: string;
  comment_section_title: string;
};

export const createBlogLoader = (locale: BlogLocale) => {
  const loadBlogPosts = async function* () {
    const dirPath = path.resolve(process.cwd(), 'data', 'blog', locale);
    const entries = await fs.opendir(dirPath);

    for await (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }

      const id = entry.name;
      const childFileNames = await fs.readdir(path.resolve(dirPath, id));

      const indexFilePath = path.resolve(dirPath, id, 'index.md');
      const data = await fs.readFile(indexFilePath, 'utf8');

      const {
        attributes: { title, date, description, comment_section_title },
        body
      } = frontmatter<Frontmatter>(data);

      if (!title || typeof title !== 'string') {
        throw new Error(`Blog post '${id}' has missing or invalid title`);
      }

      if (!date || typeof date !== 'string') {
        throw new Error(`Blog post '${id}' has missing or invalid date`);
      }

      if (!description || typeof description !== 'string') {
        throw new Error(`Blog post '${id}' has missing or invalid description`);
      }

      if (!comment_section_title || typeof comment_section_title !== 'string') {
        throw new Error(`Blog post '${id}' has missing or invalid comment_section_title`);
      }

      const readingTimeMins = readingTime(body, { wordsPerMinute: 220 }).minutes;
      const coverFileName = childFileNames.find(
        (fileName) => path.parse(fileName).name === 'cover'
      );
      const coverUrl = coverFileName && `/blog/${locale}/${id}/${coverFileName}`;
      // `share.*` is only used for link previews, it is not shown in the post
      const shareFileName = childFileNames.find(
        (fileName) => path.parse(fileName).name === 'share'
      );
      const shareImageUrl = shareFileName && `/blog/${locale}/${id}/${shareFileName}`;
      // A leading video link must not end up as the text of the excerpt
      const text = body
        .replace(/^<https?:\/\/[^>\s]+>$/gmu, '')
        .replace(/^\[(\/[^\]\s]+\.mp4)\]\(\1\)$/gmu, '')
        .trim()
        .replace(/^#{1,6} .*$/mu, (heading, offset: number) => (offset === 0 ? '' : heading));
      const excerpt = ellipsize(markdownToTxt(text).trim(), 256);

      const post: BlogPost = {
        id,
        title,
        date,
        description,
        comment_section_title,
        readingTimeMins,
        coverUrl,
        shareImageUrl,
        excerpt,
        source: body
      };

      yield post;
    }
  };

  const loadBlogPostRefs = async function* () {
    for await (const post of loadBlogPosts()) {
      const ref: BlogPostRef = {
        id: post.id,
        title: post.title,
        date: post.date,
        description: post.description,
        comment_section_title: post.comment_section_title,
        readingTimeMins: post.readingTimeMins,
        coverUrl: post.coverUrl,
        shareImageUrl: post.shareImageUrl,
        excerpt: post.excerpt
      };

      yield ref;
    }
  };

  const loadBlogPost = async (id: string) => {
    for await (const post of loadBlogPosts()) {
      if (post.id === id) {
        return post;
      }
    }

    throw new Error(`Blog post '${id}' not found`);
  };

  const publishBlogPostAssets = async (id: string) => {
    const dirPath = path.resolve(process.cwd(), 'data', 'blog', locale, id);
    const targetDirPath = path.resolve(process.cwd(), 'public', 'blog', locale, id);

    await fs.rm(targetDirPath, { recursive: true, force: true });
    await fs.cp(dirPath, targetDirPath, {
      recursive: true,
      filter: (src) => path.extname(src) !== '.md'
    });
  };

  const publishBlogFeed = async () => {
    const filePath = path.resolve(process.cwd(), 'public', 'blog', locale, 'rss.xml');
    const date = new Date();

    const feed = new Feed({
      id: getSiteUrl(),
      title: locale === 'es' ? 'Blog de Ezequiel Ludueña' : "Ezequiel Ludueña's Blog",
      description:
        locale === 'es'
          ? 'Ezequiel Ludueña - Estudiante de Ciencias de la Computación.'
          : 'Ezequiel Ludueña - Computer Science student.',
      link: getSiteUrl('/blog'),
      image: getSiteUrl('/logo.png'),
      copyright: `Copyright (c) 2024-${date.getFullYear()} Ezequiel Ludueña`,
      updated: date
    });

    for await (const post of loadBlogPosts()) {
      feed.addItem({
        id: getSiteUrl(`/blog/${locale}/${post.id}`),
        link: getSiteUrl(`/blog/${locale}/${post.id}`),
        date: new Date(post.date),
        title: post.title,
        description: post.description
      });
    }

    feed.items.sort((a, b) => b.date.getTime() - a.date.getTime());

    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.rm(filePath, { force: true });
    await fs.writeFile(filePath, feed.rss2());
  };

  return { loadBlogPosts, loadBlogPostRefs, loadBlogPost, publishBlogPostAssets, publishBlogFeed };
};
