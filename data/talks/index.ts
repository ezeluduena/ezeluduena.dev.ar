export type TalkPhoto = {
  src: string;
  alt: string;
};

export type Talk = {
  name: string;
  url?: string;
  description?: string;
  date?: string;
  event?: string;
  event_url?: string;
  video_url?: string;
  slides_url?: string;
  with?: string;
  language?: string;
  // 16:9 image, usually the first slide (public/talks/covers/)
  cover?: string;
  // Id of a related blog post, the same in both languages
  blog?: string;
  // Pictures of the event (public/talks/photos/<talk>/); the gallery is hidden when empty
  photos?: TalkPhoto[];
};

const talks: Talk[] = [
  {
    name: 'Programa SOL3: Desarrollo de software libre de gestión con Odoo Community',
    description:
      'Esta edición de la charla estuvo enfocada en los aspectos técnicos: presenta el Programa SOL3 y su propuesta de desarrollo colaborativo de soluciones de gestión basadas en software libre sobre Odoo Community, con casos de uso reales, una introducción práctica al despliegue de Odoo con Docker y una demostración de desarrollo asistido por agentes de IA.',
    date: '2026-11-07',
    event: 'AWS Student Community Day Córdoba 2026',
    event_url: 'https://awstudentcommunitydaycba.com/',
    slides_url: '/talks/programa_sol3_aws_student_community_day.pdf',
    cover: '/talks/covers/programa_sol3_aws_student_community_day.webp',
    blog: 'sol3',
    language: 'Español'
  },
  {
    name: 'SOL3: Software Libre de gestión con Odoo Community para organizaciones',
    description:
      'Esta charla describe el programa SOL3 de la Fundación Mueve. Está dirigida tanto a personas interesadas en incorporar herramientas libres de gestión basadas en Odoo en sus organizaciones, como a desarrolladores/as que quieran involucrarse en el ecosistema de Odoo.',
    date: '2026-04-25',
    event: 'FLISOL 2026, Córdoba, Argentina',
    event_url: 'https://librebase.org.ar/flisol-cordoba-2026/',
    slides_url: '/talks/programa_sol3.pdf',
    cover: '/talks/covers/programa_sol3.webp',
    blog: 'sol3',
    with: 'Araceli Acosta',
    video_url: 'https://www.youtube.com/watch?v=Mlv6Eh4_Ba0',
    language: 'Español'
  },
  {
    name: 'Todavía sirve: cómo armar tu propio servidor con una Conectar Igualdad',
    description:
      'En esta charla te contamos cómo utilizamos una netbook del programa Conectar Igualdad y YunoHost para implementar nuestro propio servidor casero con el objetivo de dejar de usar (o usar menos) servicios de terceros.',
    date: '2025-04-26',
    event: 'FLISOL 2025, Córdoba, Argentina',
    event_url: 'https://librebase.org.ar/flisol-cordoba-2025/',
    slides_url: '/talks/todavia_sirve.pdf',
    cover: '/talks/covers/todavia_sirve.webp',
    with: 'Sofía Perón Santana',
    language: 'Español'
  }
];

export const loadTalks = async function* () {
  for (const talk of talks) {
    yield talk;
  }
};
