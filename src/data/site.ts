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
  /** Subject line the email links start with. */
  emailSubject: 'From matthewbeardmore.com',

  /** Public profiles, shown beside the email address and given to search engines. An empty list shows nothing. */
  profiles: [] as { label: string; href: string }[],
  /** Certifications held, shown at the top of the skills page. An empty list shows nothing. */
  certifications: [] as string[],
  /** The CV to download, made from this data by `npm run cv`. Empty shows no button. */
  cv: '/Matthew-Beardmore-CV.pdf',
  cvButton: 'Download CV (PDF)',

  skipLink: 'Skip to content',
  /** Describes public/og.png, the picture shown when a link to the site is shared. */
  shareAlt: 'Matthew Beardmore, Senior Salesforce Developer',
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
    menu: 'Menu',
    openFiles: 'Open files',
    outline: 'Outline',
    preview: 'preview',
    dragHint: 'drag to turn',
    illustrative: 'illustrative',
    copy: 'Copy address',
    copied: 'Copied',
    copyFallback: 'Address selected',
    copyDone: 'Email address copied',
    copySelected: 'Could not reach the clipboard. The address is selected, ready to copy.',
    pause: 'pause',
    play: 'play',
    theme: 'Colour theme',
    themeNow: 'now',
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
    /** Short facts under the email button. Each one is backed up in roles.ts. */
    proof: [
      '2,000+ work items matched in minutes',
      'Components used by tens of thousands a day',
      'Associate to Team Leader in 26 months',
    ],
    profile: {
      title: 'Profile',
      text: 'I’m a Senior Salesforce Developer at Hargreaves Lansdown, where I designed and built the integration framework that connects Salesforce to the systems around it. Before that I went from Associate Software Engineer to Engineering Team Leader at Certinia in just over two years. There I co-architected a matching system that handles 2,000+ work items in minutes, and built shared components used by tens of thousands of people a day.',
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
    certifications: 'Certifications',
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
        'I started out self-employed, taking an abandoned project to market and writing the backend for a beer-vending machine. I joined Certinia in 2022 as an Associate Software Engineer, and by October 2024 I was leading an engineering team there. Since January 2026 I’ve been at Hargreaves Lansdown, leading technical architecture decisions for the Salesforce practice.',
        'I like code to be simple: thin controllers, logic in one place and one class that talks to the data. The simplest design that does the job is the one a team can maintain.',
        'Much of my work is on the parts other developers touch every day: shared components, written guidelines, code review, and the pipelines that get a release out.',
        'Outside that job I run Beardmore Development, where I take on contract Salesforce work and build websites. This site is one of mine: the models are drawn by a small renderer written for it, with no libraries.',
      ],
      link: 'See my experience',
    },
    education: {
      title: 'Education',
      school: 'Biddulph High School',
      level: 'Sixth Form · A-levels',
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
    lede: 'Email is the best way to reach me: for a role, a question about my CV, or anything else about me.',
    /** Shorter, for the card in the sidebar. */
    short: 'Email is the best way to reach me.',
    email: { title: 'Email' },
    based: { title: 'Based' },
    contractor: {
      title: 'Contract work or a website?',
      text: 'Outside my full-time role I take on contract work and websites through Beardmore Development, which has its own site and address:',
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
      caption: 'My own address, written out in full on this page.',
      alt: 'ASCII model of an at sign',
    } satisfies Figure,
  },

  /** The closing block on every page but contact and the 404. */
  next: {
    title: 'Next step',
    text: 'Hiring for Salesforce, or want to know more about something here? Email me.',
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

  footer: { eof: 'EOF', contracts: 'Contract work and websites:', contractsLink: 'Beardmore Development' },
};
