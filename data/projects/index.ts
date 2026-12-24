export type ProjectCategory = 'odoo' | 'data-science' | 'backend' | 'web';

export type ProjectStatus = 'inUse' | 'active' | 'inProgress' | 'academic';

export type Project = {
  id: string;
  categories: ProjectCategory[];
  technologies: string[];
  repoUrl?: string;
  featured?: boolean;
  image?: string;
  startYear: number;
  endYear: number;
  status: ProjectStatus;
  partOf?: string;
  homepageUrl?: string;
};

const projects: Project[] = [
  {
    id: 'futbol-ciencia-datos-2026',
    image: '/projects/futbol-ciencia-datos-2026.png',
    startYear: 2026,
    endYear: 2026,
    status: 'academic',
    categories: ['data-science'],
    technologies: ['Python', 'scikit-learn', 'XGBoost', 'UMAP'],
    repoUrl: 'https://github.com/ggonzalez-exxo/futbol-ciencia-datos-2026',
    featured: true
  },
  {
    id: 'odoo-argentina',
    image: '/projects/odoo-argentina-factura.svg',
    startYear: 2025,
    endYear: 2026,
    status: 'active',
    categories: ['odoo'],
    technologies: ['Python', 'ARCA WebServices'],
    repoUrl: 'https://github.com/Mueve-TEC/odoo-argentina/tree/19.0',
    featured: true
  },
  {
    id: 'payment-sipago',
    startYear: 2025,
    endYear: 2026,
    status: 'active',
    categories: ['odoo', 'backend'],
    technologies: ['Python', 'Checkout API'],
    repoUrl: 'https://github.com/Mueve-TEC/payment_sipago',
    featured: true
  },
  {
    id: 'sol3',
    startYear: 2025,
    endYear: 2026,
    status: 'active',
    categories: ['odoo'],
    technologies: ['Docker', 'Python', 'PostgreSQL'],
    repoUrl: 'https://github.com/Mueve-TEC/soltec-odoo/tree/19.0'
  },
  {
    id: 'inflation-adjustment',
    startYear: 2025,
    endYear: 2026,
    status: 'active',
    partOf: 'odoo-argentina',
    categories: ['odoo'],
    technologies: ['Python'],
    repoUrl:
      'https://github.com/Mueve-TEC/odoo-argentina/tree/19.0/mueve-modules/l10n_ar_inflation_adjustment'
  },
  {
    id: 'poniendo_a_trabajar_a_los_numeros',
    image: '/projects/poniendo_a_trabajar_a_los_numeros.png',
    startYear: 2024,
    endYear: 2025,
    status: 'academic',
    categories: ['data-science'],
    technologies: ['Python', 'R', 'Pandas'],
    repoUrl: 'https://github.com/ezeluduena/socio-hackathon'
  },
  {
    id: 'odoo-union',
    startYear: 2024,
    endYear: 2026,
    status: 'inUse',
    categories: ['odoo'],
    technologies: ['Python', 'PostgreSQL'],
    repoUrl: 'https://github.com/Mueve-TEC/odoo-union/tree/19.0'
  },
  {
    id: 'ezeluduena-dev-ar',
    startYear: 2024,
    endYear: 2026,
    status: 'active',
    categories: ['web'],
    technologies: ['TypeScript', 'Next.js', 'TailwindCSS', 'React.js'],
    repoUrl: 'https://github.com/ezeluduena/ezeluduena.dev.ar'
  },
  {
    id: 'la-cosa',
    image: '/projects/la-cosa.png',
    startYear: 2023,
    endYear: 2023,
    status: 'academic',
    categories: ['backend'],
    technologies: ['Python', 'FastAPI', 'WebSockets', 'PonyORM'],
    repoUrl: 'https://github.com/TukiLaCosa/backend'
  },
  {
    id: 'proyecto-final',
    startYear: 2026,
    endYear: 2026,
    status: 'inProgress',
    categories: ['odoo', 'data-science'],
    technologies: ['Python', 'Odoo', 'SLM', 'OCR']
  }
];

export const loadProjects = async function* () {
  for (const project of projects) {
    yield project;
  }
};
