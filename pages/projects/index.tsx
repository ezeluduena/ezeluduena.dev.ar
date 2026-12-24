import c from 'classnames';
import { GetStaticProps, NextPage } from 'next';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { FC } from 'react';
import { FiBookOpen, FiCode, FiExternalLink } from 'react-icons/fi';
import Heading from '~/components/heading';
import Image from '~/components/image';
import Link from '~/components/link';
import Meta from '~/components/meta';
import Paragraph from '~/components/paragraph';
import SocialLinks from '~/components/sociallinks';
import projectsTranslations from '~/data/locale/projects';
import { Project, ProjectCategory, loadProjects } from '~/data/projects';
import useLocale from '~/hooks/useLocale';
import { bufferIterable } from '~/utils/async';
import { deleteUndefined } from '~/utils/object';

type ProjectsPageProps = {
  projects: Project[];
};

type ProjectTranslation = {
  name: string;
  description: string;
  url?: string;
  highlight?: string;
};

type Translation = (typeof projectsTranslations)['es'];
type SortOrder = 'relevance' | 'recent';

const focusRing = [
  'focus-visible:outline-none',
  'focus-visible:ring-2',
  'focus-visible:ring-cyan-500',
  'focus-visible:ring-offset-2',
  'dark:focus-visible:ring-offset-neutral-900'
];

const chipClassName = (active: boolean) =>
  c('px-2', 'py-0.5', 'rounded-md', 'text-xs', 'transition-colors', focusRing, {
    'bg-cyan-700 text-white dark:bg-cyan-400 dark:text-slate-950': active,
    'bg-cyan-100/70 dark:bg-cyan-950 text-cyan-900 dark:text-cyan-100 hover:bg-cyan-200 dark:hover:bg-cyan-900':
      !active
  });

type ProjectCardProps = {
  project: Project;
  highlighted: boolean;
  t: Translation;
  locale: string;
  translate: (id: string) => ProjectTranslation;
  activeTech?: string;
  onTech: (tech: string) => void;
};

const ProjectCard: FC<ProjectCardProps> = ({
  project,
  highlighted,
  t,
  locale,
  translate,
  activeTech,
  onTech
}) => {
  const translation = translate(project.id);
  const years =
    project.startYear === project.endYear
      ? `${project.startYear}`
      : `${project.startYear}–${project.endYear}`;

  return (
    <article
      id={project.id}
      className={c(
        'relative',
        'flex',
        'flex-col',
        'overflow-hidden',
        'rounded-xl',
        'border',
        'shadow-sm',
        'transition',
        'hover:shadow-lg',
        'hover:border-cyan-500',
        'motion-safe:hover:-translate-y-0.5',
        highlighted
          ? [
              'border-cyan-500',
              'dark:border-cyan-700',
              'ring-1',
              'ring-cyan-500/40',
              'bg-cyan-50/60',
              'dark:bg-cyan-950/30'
            ]
          : ['border-neutral-200', 'dark:border-neutral-700', 'dark:bg-neutral-800/40']
      )}
    >
      {/* Decorative: the card text already says what the project is */}
      <div
        className={c(
          'bg-slate-900',
          // The SVGs are already 20:9; taller pictures are cropped so they span the whole card
          '[&>img]:aspect-[20/9] [&>img]:w-full [&>img]:object-cover [&>img]:object-[50%_20%]'
        )}
      >
        <Image
          src={project.image ?? `/projects/${project.id}.svg`}
          alt=""
          width={400}
          height={180}
        />
      </div>

      <div className={c('flex', 'flex-col', 'grow', 'gap-2', 'p-4')}>
        <p
          className={c(
            'flex',
            'items-center',
            'justify-between',
            'gap-2',
            'text-xs',
            'text-neutral-600',
            'dark:text-neutral-400'
          )}
        >
          <span className="tabular-nums">{years}</span>
          <span className="sr-only"> · </span>
          <span
            className={c(
              'rounded-full',
              'border',
              'border-neutral-300',
              'dark:border-neutral-600',
              'px-2',
              'py-0.5'
            )}
          >
            {t.status[project.status]}
          </span>
        </p>
        <h3 className={c('text-lg', 'font-semibold', 'leading-snug')}>
          {translation.url ? (
            // The `after` box stretches this link over the whole card
            <NextLink
              href={translation.url}
              className={c('after:absolute', 'after:inset-0', 'rounded', focusRing)}
            >
              {translation.name}
            </NextLink>
          ) : (
            translation.name
          )}
        </h3>
        {translation.highlight && (
          <p
            className={c(
              'text-sm',
              'font-medium',
              'leading-snug',
              'text-cyan-700',
              'dark:text-cyan-300'
            )}
          >
            {translation.highlight}
          </p>
        )}
        <p className={c('text-sm', 'leading-relaxed', 'text-neutral-700', 'dark:text-neutral-300')}>
          {translation.description}
        </p>
        {project.partOf && (
          <p className="relative z-10 w-fit text-sm">
            {t.partOfLabel}{' '}
            <Link href={`/blog/${locale}/${project.partOf}`}>{translate(project.partOf).name}</Link>
          </p>
        )}

        <div
          className={c(
            'relative',
            'z-10',
            'w-fit',
            'flex',
            'flex-wrap',
            'gap-1.5',
            'mt-auto',
            'pt-2'
          )}
        >
          {project.technologies.map((tech) => (
            <button
              key={tech}
              type="button"
              aria-pressed={activeTech === tech}
              onClick={() => onTech(tech)}
              className={chipClassName(activeTech === tech)}
            >
              {tech}
            </button>
          ))}
        </div>

        <div
          className={c(
            'relative',
            'z-10',
            'flex',
            'flex-wrap',
            'gap-4',
            'mt-1',
            'pt-3',
            'border-t',
            'border-neutral-200',
            'dark:border-neutral-700',
            'text-sm',
            'font-medium'
          )}
        >
          {translation.url && (
            <Link href={translation.url}>
              <FiBookOpen className={c('inline', 'mr-1')} />
              {t.readLabel}
              <span className="sr-only">: {translation.name}</span>
            </Link>
          )}
          {project.repoUrl && (
            <Link href={project.repoUrl}>
              <FiCode className={c('inline', 'mr-1')} />
              {t.codeLabel}
              <span className="sr-only">: {translation.name}</span>
            </Link>
          )}
          {project.homepageUrl && (
            <Link href={project.homepageUrl}>
              <FiExternalLink className={c('inline', 'mr-1')} />
              {project.homepageUrl}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const ProjectsPage: NextPage<ProjectsPageProps> = ({ projects }) => {
  const router = useRouter();
  const locale = useLocale().locale;
  const t = projectsTranslations[locale];
  const categories = Object.keys(t.categories) as (ProjectCategory | 'all')[];

  // Filters live in the URL (?cat=&tech=&sort=) so a filtered view can be shared
  const activeCategory =
    categories.find((category) => category === first(router.query.cat)) ?? 'all';
  const activeTech = first(router.query.tech);
  const sort: SortOrder = first(router.query.sort) === 'recent' ? 'recent' : 'relevance';

  const setFilters = (changes: { cat?: string; tech?: string; sort?: string }) => {
    const next = {
      cat: activeCategory,
      tech: activeTech,
      sort,
      ...changes
    };
    const query = Object.fromEntries(
      Object.entries(next).filter(([, value]) => value && value !== 'all' && value !== 'relevance')
    ) as Record<string, string>;

    router.replace({ pathname: router.pathname, query }, undefined, {
      shallow: true,
      scroll: false
    });
  };

  const withTech = activeTech
    ? projects.filter((p) => p.technologies.includes(activeTech))
    : projects;
  const inCategory = (category: ProjectCategory | 'all') =>
    category === 'all' ? withTech : withTech.filter((p) => p.categories.includes(category));
  const filteredProjects = inCategory(activeCategory);

  const translate = (id: string): ProjectTranslation =>
    (t.projects as Record<string, ProjectTranslation>)[id] ?? {
      name: id,
      description: ''
    };

  const isFiltered = activeCategory !== 'all' || Boolean(activeTech);
  // Featured and other projects are only told apart in the default, unfiltered view
  const sectioned = sort === 'relevance' && !isFiltered;

  const sortedProjects =
    sort === 'recent'
      ? [...filteredProjects].sort((a, b) => b.endYear - a.endYear || b.startYear - a.startYear)
      : [...filteredProjects].sort(
          (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false)
        );

  const groups = !sectioned
    ? [{ title: undefined, items: sortedProjects }]
    : [
        { title: t.featuredTitle, items: filteredProjects.filter((p) => p.featured) },
        { title: t.othersTitle, items: filteredProjects.filter((p) => !p.featured) }
      ];

  return (
    <>
      <Meta title={t.title} description={t.description} />

      <section>
        <Heading>{t.title}</Heading>
        <Paragraph>{t.description}</Paragraph>
      </section>

      <div
        className={c(
          'flex',
          'flex-wrap',
          'items-center',
          'justify-between',
          'gap-3',
          'mt-6',
          'pb-4',
          'border-b',
          'border-neutral-200',
          'dark:border-neutral-800'
        )}
      >
        {/* Category filter tabs */}
        <div className={c('flex', 'flex-wrap', 'gap-2')}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={activeCategory === cat}
              aria-controls="projects-list"
              onClick={() => setFilters({ cat })}
              className={c(
                'flex',
                'items-center',
                'gap-1.5',
                'pl-3',
                'pr-1.5',
                'py-1',
                'rounded-full',
                'text-sm',
                'border',
                'transition-colors',
                focusRing,
                {
                  'border-cyan-700 bg-cyan-700 text-white dark:border-cyan-400 dark:bg-cyan-400 dark:text-slate-950':
                    activeCategory === cat,
                  'border-neutral-300 dark:border-neutral-700 hover:border-cyan-500 dark:hover:border-cyan-500':
                    activeCategory !== cat
                }
              )}
            >
              {t.categories[cat]}
              <span
                className={c(
                  'min-w-6',
                  'rounded-full',
                  'px-1.5',
                  'text-xs',
                  'leading-5',
                  'tabular-nums',
                  activeCategory === cat
                    ? 'bg-white/20 dark:bg-slate-950/15'
                    : 'bg-neutral-100 dark:bg-neutral-800'
                )}
              >
                {inCategory(cat).length}
              </span>
            </button>
          ))}
        </div>

        <label className={c('flex', 'items-center', 'gap-2', 'ml-auto', 'text-sm')}>
          {t.sortLabel}
          <select
            value={sort}
            onChange={(event) => setFilters({ sort: event.target.value })}
            className={c(
              'rounded-lg',
              'border',
              'border-neutral-300',
              'dark:border-neutral-700',
              'bg-white',
              'dark:bg-neutral-900',
              'px-2',
              'py-1',
              focusRing
            )}
          >
            <option value="relevance">{t.sortRelevance}</option>
            <option value="recent">{t.sortRecent}</option>
          </select>
        </label>
      </div>

      {activeTech && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setFilters({ tech: undefined })}
            className={chipClassName(true)}
          >
            {t.filterLabel}: {activeTech} ✕<span className="sr-only"> {t.clearLabel}</span>
          </button>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {filteredProjects.length} {t.resultsLabel}
      </p>

      <div id="projects-list" className="mt-6">
        {filteredProjects.length === 0 && (
          <p className={c('text-neutral-600', 'dark:text-neutral-400')}>{t.empty}</p>
        )}

        {groups
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <section key={group.title ?? 'all'} className={c('mt-10', 'first:mt-0')}>
              {group.title && <Heading level={2}>{group.title}</Heading>}
              <div className={c('grid', 'md:grid-cols-2', 'lg:grid-cols-3', 'gap-4')}>
                {group.items.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    highlighted={sectioned && Boolean(project.featured)}
                    t={t}
                    locale={locale}
                    translate={translate}
                    activeTech={activeTech}
                    onTech={(tech) => setFilters({ tech: tech === activeTech ? undefined : tech })}
                  />
                ))}
              </div>
            </section>
          ))}
      </div>

      <SocialLinks />
    </>
  );
};

export const getStaticProps: GetStaticProps<ProjectsPageProps> = async () => {
  const projects = await bufferIterable(loadProjects());

  // Remove undefined values because they cannot be serialized
  deleteUndefined(projects);

  return {
    props: {
      projects
    }
  };
};

export default ProjectsPage;
