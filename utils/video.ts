/**
 * Returns the embeddable player URL for a YouTube or Google Drive video link,
 * or `undefined` when the link is not one of them.
 */
export const getVideoEmbedUrl = (href: string): string | undefined => {
  let url: URL;

  try {
    url = new URL(href);
  } catch {
    return undefined;
  }

  const host = url.hostname.replace(/^(www|m)\./u, '');

  if (host === 'drive.google.com') {
    const id = /^\/file\/d\/([\w-]+)/u.exec(url.pathname)?.[1];

    return id && `https://drive.google.com/file/d/${id}/preview`;
  }

  let id: string | null | undefined;

  if (host === 'youtu.be') {
    id = url.pathname.slice(1);
  } else if (host === 'youtube.com') {
    id =
      url.pathname === '/watch'
        ? url.searchParams.get('v')
        : /^\/(?:shorts|embed|live)\/([^/]+)/u.exec(url.pathname)?.[1];
  }

  if (!id || !/^[\w-]{11}$/u.test(id)) {
    return undefined;
  }

  // Keep the start time of links such as `?t=90` or `?t=90s`
  const start = /^(\d+)s?$/u.exec(url.searchParams.get('t') ?? '')?.[1];

  return `https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ''}`;
};
