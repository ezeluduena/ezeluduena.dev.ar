import c from 'classnames';
import { GetStaticProps, NextPage } from 'next';
import NextLink from 'next/link';
import { FC } from 'react';
import {
  FiBookOpen,
  FiCalendar,
  FiFileText,
  FiMapPin,
  FiMessageCircle,
  FiUsers,
  FiVideo
} from 'react-icons/fi';
import Heading from '~/components/heading';
import Image from '~/components/image';
import Inline from '~/components/inline';
import Link from '~/components/link';
import Meta from '~/components/meta';
import Paragraph from '~/components/paragraph';
import SocialLinks from '~/components/sociallinks';
import Timeline from '~/components/timeline';
import TimelineItem from '~/components/timelineItem';
import talksTranslations from '~/data/locale/talks';
import { Talk, loadTalks } from '~/data/talks';
import useLocale from '~/hooks/useLocale';
import { groupBy } from '~/utils/array';
import { bufferIterable } from '~/utils/async';
import { deleteUndefined } from '~/utils/object';

type TalksPageProps = {
  talks: Talk[];
};

const focusRing = [
  'focus-visible:outline-none',
  'focus-visible:ring-2',
  'focus-visible:ring-cyan-500',
  'focus-visible:ring-offset-2',
  'dark:focus-visible:ring-offset-neutral-900'
];

const actionClassName = (primary: boolean) =>
  c(
    'inline-flex',
    'items-center',
    'gap-1.5',
    'rounded-lg',
    'border',
    'px-3',
    'py-1.5',
    'text-sm',
    'font-medium',
    'transition-colors',
    focusRing,
    primary
      ? 'border-cyan-700 bg-cyan-700 text-white hover:bg-cyan-800 dark:border-cyan-400 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300'
      : 'border-neutral-300 dark:border-neutral-600 hover:border-cyan-500 dark:hover:border-cyan-500'
  );

type TalkCardProps = {
  talk: Talk;
  locale: 'en' | 'es';
  priority: boolean;
};

const TalkCard: FC<TalkCardProps> = ({ talk, locale, priority }) => {
  const t: { [key: string]: string } = talksTranslations[locale];
  const translate = (value: string) => t[value] || value;
  const name = translate(talk.name);
  const slidesUrl = talk.slides_url && translate(talk.slides_url);

  const cover = talk.cover && (
    <Image src={talk.cover} alt={`${t.cover}: ${name}`} priority={priority} />
  );
  const coverClassName = c(
    'block',
    'self-start',
    'overflow-hidden',
    'bg-neutral-100',
    'border-b',
    'md:border-b-0',
    'md:border-r',
    'border-neutral-200',
    'dark:border-neutral-700',
    'md:w-2/5',
    'md:shrink-0',
    'md:m-4',
    'md:mr-0',
    'md:border',
    'md:rounded-lg',
    '[&>img]:aspect-video [&>img]:w-full [&>img]:object-cover'
  );

  return (
    <article
      className={c(
        'relative',
        'flex',
        'flex-col',
        'md:flex-row',
        'overflow-hidden',
        'rounded-xl',
        'border',
        'border-neutral-200',
        'dark:border-neutral-700',
        'dark:bg-neutral-800/40',
        'shadow-sm',
        'transition',
        'hover:border-cyan-500',
        'dark:hover:border-cyan-500',
        'hover:shadow-lg'
      )}
    >
      {cover && <div className={coverClassName}>{cover}</div>}

      <div className={c('flex', 'flex-col', 'grow', 'min-w-0', 'gap-2', 'p-4')}>
        <h3 className={c('text-lg', 'font-semibold', 'leading-snug')}>
          {slidesUrl ? (
            // The `after` box stretches this link over the whole card
            <a
              href={slidesUrl}
              target="_blank"
              rel="noreferrer"
              className={c('after:absolute', 'after:inset-0', 'rounded', focusRing)}
            >
              {name}
            </a>
          ) : (
            name
          )}
        </h3>

        <div
          className={c(
            'flex',
            'flex-wrap',
            'gap-x-3',
            'gap-y-1',
            'text-sm',
            'font-medium',
            'text-cyan-800',
            'dark:text-cyan-300'
          )}
        >
          {talk.event && (
            <Inline>
              <FiMapPin aria-hidden className="shrink-0" />
              {talk.event_url ? (
                <Link href={translate(talk.event_url)} className="relative z-10">
                  {translate(talk.event)}
                </Link>
              ) : (
                <span>{translate(talk.event)}</span>
              )}
            </Inline>
          )}
          {talk.date && (
            <Inline>
              <FiCalendar aria-hidden className="shrink-0" />
              <time dateTime={talk.date}>
                {new Date(talk.date).toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
                  timeZone: 'UTC',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </time>
            </Inline>
          )}
        </div>

        {talk.description && (
          <p
            className={c('text-sm', 'leading-relaxed', 'text-neutral-700', 'dark:text-neutral-300')}
          >
            {translate(talk.description)}
          </p>
        )}

        {(talk.with || talk.language) && (
          <div
            className={c(
              'flex',
              'flex-wrap',
              'gap-x-3',
              'gap-y-1',
              'text-sm',
              'text-neutral-600',
              'dark:text-neutral-400'
            )}
          >
            {talk.with && (
              <Inline>
                <FiUsers aria-hidden className="shrink-0" />
                <span>
                  {t.with} {translate(talk.with)}
                </span>
              </Inline>
            )}
            {talk.language && (
              <Inline>
                <FiMessageCircle aria-hidden className="shrink-0" />
                <span>
                  <span className="sr-only">{t.language}: </span>
                  {translate(talk.language)}
                </span>
              </Inline>
            )}
          </div>
        )}

        {talk.photos && talk.photos.length > 0 && (
          <ul
            aria-label={t.photos}
            className={c('relative', 'z-10', 'grid', 'grid-cols-3', 'sm:grid-cols-4', 'gap-2')}
          >
            {talk.photos.map((photo) => (
              <li key={photo.src}>
                <a
                  href={photo.src}
                  target="_blank"
                  rel="noreferrer"
                  className={c(
                    'block',
                    'rounded-md',
                    '[&>img]:aspect-square [&>img]:w-full [&>img]:rounded-md [&>img]:object-cover',
                    focusRing
                  )}
                >
                  <Image src={photo.src} alt={translate(photo.alt)} />
                </a>
              </li>
            ))}
          </ul>
        )}

        {(slidesUrl || talk.video_url || talk.blog) && (
          <div
            className={c(
              'relative',
              'z-10',
              'w-fit',
              'flex',
              'flex-wrap',
              'gap-2',
              'mt-auto',
              'pt-2'
            )}
          >
            {slidesUrl && (
              <a
                href={slidesUrl}
                target="_blank"
                rel="noreferrer"
                className={actionClassName(true)}
              >
                <FiFileText aria-hidden />
                {t.slides}
                <span className="sr-only">: {name} (PDF)</span>
              </a>
            )}
            {talk.video_url && (
              <a
                href={translate(talk.video_url)}
                target="_blank"
                rel="noreferrer"
                className={actionClassName(false)}
              >
                <FiVideo aria-hidden />
                {t.video}
                <span className="sr-only">: {name}</span>
              </a>
            )}
            {talk.blog && (
              <NextLink href={`/blog/${locale}/${talk.blog}`} className={actionClassName(false)}>
                <FiBookOpen aria-hidden />
                {t.post}
                <span className="sr-only">: {name}</span>
              </NextLink>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

const TalksPage: NextPage<TalksPageProps> = ({ talks }) => {
  const locale = useLocale().locale;
  const t = talksTranslations[locale];

  const talksByYear = groupBy(talks, (talk) =>
    talk.date ? new Date(talk.date).getUTCFullYear() : new Date().getFullYear()
  ).sort((a, b) => b.key - a.key);

  return (
    <>
      <Meta title={t.title} description={t.description} />

      <section>
        <Heading>{t.title}</Heading>
        <Paragraph>{t.description}</Paragraph>
      </section>

      <div className={c('mt-8', 'space-y-6')}>
        {talksByYear.map(({ key: year, items }, i) => (
          <section key={year}>
            <Heading level={2}>{year}</Heading>

            <div className={c('sm:ml-4')}>
              <Timeline>
                {items.map((talk, j) => (
                  <TimelineItem key={talk.name}>
                    <div className="py-1">
                      <TalkCard talk={talk} locale={locale} priority={i === 0 && j === 0} />
                    </div>
                  </TimelineItem>
                ))}
              </Timeline>
            </div>
          </section>
        ))}
      </div>

      <SocialLinks />
    </>
  );
};

export const getStaticProps: GetStaticProps<TalksPageProps> = async () => {
  const talks = await bufferIterable(loadTalks());

  // Remove undefined values because they cannot be serialized
  deleteUndefined(talks);
  talks.sort((a, b) => (b.date ? Date.parse(b.date) : 0) - (a.date ? Date.parse(a.date) : 0));
  return {
    props: {
      talks
    }
  };
};

export default TalksPage;
