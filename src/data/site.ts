// Site-wide and per-page copy. Roles are in roles.ts and skill groups in skills.ts.
// Edit wording here; markup is in src/pages and src/components.
// The site is drawn as a code editor: each page is a "file" (see src/lib/files.ts for the
// file names) with a preview pane that shows an ASCII model (`figure` below).

export interface Grade {
  grade: string;
  subject: string;
}

/** The preview pane beside each file: which ASCII model to draw, and the words around it. */
export interface Figure {
  /** Key of a model in src/scripts/ascii/models.ts. */
  model: string;
  /** File-style name shown in the pane's title bar. */
  name: string;
  /** One sentence under the model. */
  caption: string;
  /** Text alternative for the canvas. */
  alt: string;
  /** Words drawn inside the model, where it has any. */
  labels?: string[];
}

const name = 'Matthew Beardmore';

export const site = {
  name,
  email: 'me@matthewbeardmore.com',
  emailButton: 'Email me',
  skipLink: 'Skip to content',
  location: 'Staffordshire, UK · Remote',

  /** Shown in the title bar; links home. */
  wordmark: 'matthewBeardmore',
  /** The same, for narrow screens. */
  wordmarkShort: 'mB',
  /** Root folder name in the file tree and breadcrumb. */
  repo: 'matthewbeardmore.com',

  // Words on the editor chrome itself.
  ui: {
    explorer: 'Explorer',
    files: 'Files',
    openFiles: 'Open files',
    outline: 'Outline',
    preview: 'preview',
    dragHint: 'drag to turn',
    illustrative: 'illustrative',
    copy: 'Copy address',
    copied: 'Copied',
    copyFallback: 'Selected, press Ctrl/Cmd+C',
    theme: 'Switch colour theme',
    dark: 'dark',
    light: 'light',
    branch: 'main',
    encoding: 'UTF-8',
    opened: 'opened',
    backToTop: 'Back to top',
  },

  // Key to the career graph on the experience page.
  legend: {
    title: 'Legend',
    route: 'Career route',
    role: 'Role',
    current: 'Current position',
  },

  home: {
    metaTitle: `${name} · Senior Salesforce Developer`,
    description:
      'Matthew Beardmore is a Senior Salesforce Developer based in Staffordshire, UK. Integration frameworks, Apex architecture and engineering team leadership.',
    heading: 'Senior Salesforce Developer',
    /** The part of the heading set in the accent italic. Must be the end of `heading`. */
    headingAccent: 'Developer',
    lede: 'I build integration frameworks and Apex systems that hold up at enterprise scale, and lead the teams around them.',
    profile: {
      title: 'Profile',
      text: 'I’m a Senior Salesforce Developer with deep expertise in Apex, Lightning Web Components and platform architecture, delivering scalable solutions for global enterprise clients. I’m currently at Hargreaves Lansdown; before that I progressed from Associate Software Engineer to Engineering Team Leader at Certinia.',
      link: 'More about me',
    },
    experience: {
      title: 'Experience',
      link: 'All experience',
    },
    onward: {
      title: 'Other files',
      links: [
        {
          title: 'Skills',
          text: 'What I work with, and where I have used it.',
          href: '/skills/',
        },
        {
          title: 'About',
          text: 'Profile, education and life off the clock.',
          href: '/about/',
        },
        {
          title: 'Contact',
          text: 'Email is the best way to reach me.',
          href: '/contact/',
        },
      ],
    },
    tree: { title: 'In this repository' },
    figure: {
      model: 'cloud',
      name: 'org.cloud',
      caption: 'A Salesforce org drawn as a cloud made of this site’s own source, with data rising into it.',
      alt: 'ASCII model of a cloud made of characters, with columns of data glyphs rising into it',
      labels: ['SALESFORCE', 'APEX / LWC', 'REST IN + OUT'],
    } satisfies Figure,
  },

  experience: {
    metaTitle: `Experience · ${name}`,
    description:
      'Where Matthew Beardmore has worked: Hargreaves Lansdown, Certinia and self-employed full stack development.',
    heading: 'Experience',
    lede: 'Five roles, newest first. Select a role for the full detail.',
    figure: {
      model: 'graph',
      name: 'career.graph',
      caption: 'One node per role, placed by start date. Two lanes overlap, as the dates do.',
      alt: 'ASCII model of a commit graph with one node per role, from 2022 to the present',
    } satisfies Figure,
  },

  // Shared wording for role cards and role pages.
  role: {
    view: 'View role',
    overviewTitle: 'Overview',
    pointsTitle: 'What I did',
    sketchTitle: 'Sketch',
    navLabel: 'Other roles',
    newer: 'Newer role',
    older: 'Older role',
    all: 'All experience',
    allText: 'Back to the full list of roles.',
  },

  skills: {
    metaTitle: `Skills · ${name}`,
    description:
      'Matthew Beardmore’s skills: Salesforce engineering, integration, architecture, DevOps and collaboration, and the roles where each was used.',
    heading: 'Skills',
    lede: 'What I work with, and where I have used it.',
    usedAt: 'Used at',
    figure: {
      model: 'stack',
      name: 'skills.stack',
      caption: 'The five skill groups as one stack, with work moving up and down through it.',
      alt: 'ASCII model of five stacked layers, one for each skill group',
    } satisfies Figure,
  },

  about: {
    metaTitle: `About · ${name}`,
    description:
      'About Matthew Beardmore: Senior Salesforce Developer in Staffordshire, UK. Profile, education and interests.',
    heading: 'About',
    lede: 'Senior Salesforce Developer, based in Staffordshire and working remotely.',
    profile: {
      title: 'Profile',
      paragraphs: [
        'I’m a Senior Salesforce Developer with deep expertise in Apex, Lightning Web Components and platform architecture, delivering scalable solutions for global enterprise clients.',
        'I design high-performance, bulk-processing and asynchronous systems that push platform limits, and build integration frameworks that connect Salesforce to external systems via REST APIs.',
        'I have a strong DevOps background across CI/CD pipelines, packaging and release management, with a track record of raising quality through code review, testing and clear technical documentation, and of translating business needs into pragmatic, maintainable platform design.',
      ],
      link: 'See my experience',
    },
    education: {
      title: 'Education',
      school: 'Biddulph High School',
      level: 'Sixth Form',
      grades: [
        { grade: 'A*', subject: 'Computer Science' },
        { grade: 'A*', subject: 'Mathematics' },
        { grade: 'A', subject: 'Business Studies' },
      ] satisfies Grade[],
    },
    offTheClock: {
      title: 'Off the clock',
      hobbies: ['Rugby', 'Wine tasting', 'Powerlifting', 'Hiking'],
    },
    figure: {
      model: 'author',
      name: 'author.model',
      caption: 'Initials in braces, with life off the clock in orbit.',
      alt: 'ASCII model of the initials M B inside curly braces',
    } satisfies Figure,
  },

  contact: {
    metaTitle: `Contact · ${name}`,
    description: 'Contact Matthew Beardmore, Senior Salesforce Developer, by email.',
    heading: 'Contact',
    lede: 'Email is the best way to reach me.',
    email: { title: 'Email' },
    based: { title: 'Based' },
    contractor: {
      title: 'Need a contractor?',
      text: 'I take on contract work through Beardmore Development.',
      linkText: 'beardmoredevelopment.com',
      href: 'https://beardmoredevelopment.com',
    },
    terminal: {
      title: 'Or ask the terminal',
      shell: 'bash',
      placeholder: 'type help, or use the buttons',
      run: 'run',
      intro: 'Type help, or use the buttons below.',
    },
    figure: {
      model: 'at',
      name: 'at.model',
      caption: 'One address. It is written out in full beside this.',
      alt: 'ASCII model of an at sign',
    } satisfies Figure,
  },

  notFound: {
    metaTitle: `No such file · ${name}`,
    description: 'Page not found.',
    label: '404',
    heading: 'No such file',
    lede: 'That path isn’t in this repository.',
    link: 'Back to README.md',
    figure: {
      model: 'missing',
      name: '404.model',
      caption: 'Nothing is stored at this path.',
      alt: 'ASCII model of the number 404',
    } satisfies Figure,
  },

  footer: { eof: 'EOF' },
};
