const projectsTranslations = {
  en: {
    title: 'Projects',
    description:
      'These are some projects I have been working on. Each one links to a post with more information and to its code.',
    resultsLabel: 'results',
    featuredTitle: 'Featured',
    filterLabel: 'Technology',
    clearLabel: 'Remove filter',
    sortLabel: 'Sort by',
    sortRelevance: 'Relevance',
    sortRecent: 'Most recent',
    partOfLabel: 'Part of',
    status: {
      inUse: 'In production',
      active: 'In production',
      inProgress: 'In progress',
      academic: 'Academic'
    },
    othersTitle: 'Other projects',
    readLabel: 'Read',
    codeLabel: 'Code',
    empty: 'There are no projects in this category yet.',
    categories: {
      'all': 'All',
      'odoo': 'Odoo',
      'data-science': 'Data Science',
      'backend': 'Backend',
      'web': 'Web'
    },
    projects: {
      'proyecto-final': {
        name: 'Final project: supplier invoice loading with AI',
        description:
          'Automating supplier invoice loading in Odoo with small language models, classification and OCR.',
        highlight: 'Computer Science final degree project'
      },
      'sol3': {
        name: 'SOL3 Odoo',
        description:
          'Turnkey Odoo image designed for NGOs, worker cooperatives, and other organizations in the solidarity economy.',
        url: '/blog/en/sol3',
        highlight: 'Functional analysis and in-house modules of the image'
      },
      'odoo-argentina': {
        name: 'Odoo Argentina',
        description:
          'Argentine localization for Odoo 19 Community Edition. Integration of ARCA Web Services for electronic invoicing and information updates.',
        url: '/blog/en/odoo-argentina',
        highlight: 'I set up the repository and the move to 19 · 40+ modules'
      },
      'inflation-adjustment': {
        name: 'Inflation Adjustment',
        description:
          'Odoo module for assisted creation of inflation adjustment journal entries required in Argentina.',
        url: '/blog/en/inflation-adjustment',
        highlight: 'Built from scratch · Odoo 16 and 19'
      },
      'payment-sipago': {
        name: 'Payment Sipago',
        description: "Odoo module to integrate Sipago's checkout service for website sales.",
        url: '/blog/en/payment-sipago',
        highlight: 'Built from scratch · Odoo 16 and 19'
      },
      'poniendo_a_trabajar_a_los_numeros': {
        name: 'Putting the numbers to work',
        description:
          'Correlation analysis between the national budget for employment policies and labor rates in Argentina.',
        url: '/blog/en/poniendo_a_trabajar_a_los_numeros',
        highlight: 'Team of four · SocioHackathon'
      },
      'futbol-ciencia-datos-2026': {
        name: 'Applied Data Science in Football',
        description:
          'Mentorship project on football analytics with Wyscout 2017/18 data: SPADL, xG, xT, VAEP, player clustering and a scouting system.',
        url: '/blog/en/futbol-ciencia-datos-2026',
        highlight: 'Team of four · data science diploma'
      },
      'odoo-union': {
        name: 'Odoo Union',
        description: 'An Odoo module pack for labor union management.',
        url: '/blog/en/odoo-union',
        highlight: 'I wrote most of the code · used by five organizations'
      },
      'ezeluduena-dev-ar': {
        name: 'ezeluduena.dev.ar',
        description: 'My personal website.',
        url: '/blog/en/ezeluduena',
        highlight: 'Design and development'
      },
      'la-cosa': {
        name: 'Stay Away',
        description: 'The backend of a web implementation of the board game "Stay Away".',
        url: '/blog/en/la_cosa',
        highlight: 'Backend developer and scrum master · team of seven'
      }
    }
  },
  es: {
    title: 'Proyectos',
    description:
      'Estos son algunos proyectos en los que estuve trabajando. Cada uno tiene un post con más información y un enlace a su código.',
    resultsLabel: 'resultados',
    featuredTitle: 'Destacados',
    filterLabel: 'Tecnología',
    clearLabel: 'Quitar filtro',
    sortLabel: 'Ordenar por',
    sortRelevance: 'Relevancia',
    sortRecent: 'Más recientes',
    partOfLabel: 'Parte de',
    status: {
      inUse: 'En producción',
      active: 'En producción',
      inProgress: 'En curso',
      academic: 'Académico'
    },
    othersTitle: 'Otros proyectos',
    readLabel: 'Leer',
    codeLabel: 'Código',
    empty: 'Todavía no hay proyectos en esta categoría.',
    categories: {
      'all': 'Todos',
      'odoo': 'Odoo',
      'data-science': 'Ciencia de Datos',
      'backend': 'Backend',
      'web': 'Web'
    },
    projects: {
      'proyecto-final': {
        name: 'Trabajo final: carga de facturas con IA',
        description:
          'Automatización de la carga de facturas de proveedores en Odoo con modelos de lenguaje pequeños, clasificación y OCR.',
        highlight: 'Trabajo final de Ciencias de la Computación'
      },
      'sol3': {
        name: 'SOL3 Odoo',
        description:
          'Imagen de Odoo "Llave en mano" pensada para ONGs, cooperativas de trabajo y organizaciones de la economía solidaria.',
        url: '/blog/es/sol3',
        highlight: 'Análisis funcional y módulos propios de la imagen'
      },
      'odoo-argentina': {
        name: 'Odoo Argentina',
        description:
          'Localización Argentina para Odoo 19 Community Edition. Integración de Web Services de ARCA para facturación electrónica y actualización de información.',
        url: '/blog/es/odoo-argentina',
        highlight: 'Armé el repositorio y el paso a 19 · más de 40 módulos'
      },
      'inflation-adjustment': {
        name: 'Ajuste por Inflación',
        description:
          'Módulo de Odoo para la creación asistida de asientos contables de ajuste por inflación requeridos en Argentina.',
        url: '/blog/es/inflation-adjustment',
        highlight: 'Desarrollado desde cero · Odoo 16 y 19'
      },
      'payment-sipago': {
        name: 'Payment Sipago',
        description:
          'Integración de la pasarela de pago de Sipago para ventas online en el sitio web de Odoo.',
        url: '/blog/es/payment-sipago',
        highlight: 'Desarrollado desde cero · Odoo 16 y 19'
      },
      'poniendo_a_trabajar_a_los_numeros': {
        name: 'Poniendo a trabajar a los números',
        description:
          'Análisis de correlación entre el presupuesto en políticas de empleo y las tasas laborales en Argentina.',
        url: '/blog/es/poniendo_a_trabajar_a_los_numeros',
        highlight: 'Equipo de cuatro · SocioHackathon'
      },
      'futbol-ciencia-datos-2026': {
        name: 'Ciencia de Datos Aplicada al Fútbol',
        description:
          'Proyecto de mentoría sobre analítica de fútbol con datos Wyscout 2017/18: SPADL, xG, xT, VAEP, clustering de jugadores y sistema de scouting.',
        url: '/blog/es/futbol-ciencia-datos-2026',
        highlight: 'Equipo de cuatro · diplomatura en ciencia de datos'
      },
      'odoo-union': {
        name: 'Odoo Union',
        description: 'Un paquete de módulos de Odoo para la gestión de sindicatos laborales.',
        url: '/blog/es/odoo-union',
        highlight: 'Escribí la mayor parte del código · lo usan cinco organizaciones'
      },
      'ezeluduena-dev-ar': {
        name: 'ezeluduena.dev.ar',
        description: 'Mi sitio web personal.',
        url: '/blog/es/ezeluduena',
        highlight: 'Diseño y desarrollo'
      },
      'la-cosa': {
        name: 'La Cosa',
        description: 'Desarrollo backend de una implementación web del juego de mesa "La Cosa".',
        url: '/blog/es/la_cosa',
        highlight: 'Desarrollador backend y scrum master · equipo de siete'
      }
    }
  }
};

export default projectsTranslations;
