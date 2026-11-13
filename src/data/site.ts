// Site-wide and per-page copy. Roles are in roles.ts and skill groups in skills.ts.
// Edit wording here; markup is in src/pages and src/components.

export interface Grade {
  grade: string;
  subject: string;
}

const name = 'Matthew Beardmore';

export const site = {
  name,
  email: 'me@matthewbeardmore.com',
  emailButton: 'Email me',
  skipLink: 'Skip to content',
  location: 'Staffordshire, UK · Remote',

  nav: [
    { label: 'Experience', href: '/experience/' },
    { label: 'Skills', href: '/skills/' },
    { label: 'About', href: '/about/' },
    { label: 'Contact', href: '/contact/' },
  ],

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
    label: 'Sheet 01 · Staffordshire, UK · Remote',
    heading: 'Senior Salesforce Developer',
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
      title: 'Other sheets',
      sheets: [
        {
          label: 'Sheet 03',
          title: 'Skills',
          text: 'What I work with, and where I have used it.',
          href: '/skills/',
        },
        {
          label: 'Sheet 04',
          title: 'About',
          text: 'Profile, education and life off the clock.',
          href: '/about/',
        },
        {
          label: 'Sheet 05',
          title: 'Contact',
          text: 'Email is the best way to reach me.',
          href: '/contact/',
        },
      ],
    },
  },

  experience: {
    metaTitle: `Experience · ${name}`,
    description:
      'Where Matthew Beardmore has worked: Hargreaves Lansdown, Certinia and self-employed full stack development.',
    label: 'Sheet 02',
    heading: 'Experience',
    lede: 'Five roles, newest first. Select a role for the full detail.',
  },

  // Shared wording for role cards and role pages.
  role: {
    view: 'View role',
    overviewTitle: 'Overview',
    pointsTitle: 'What I did',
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
    label: 'Sheet 03',
    heading: 'Skills',
    lede: 'What I work with, and where I have used it.',
    usedAt: 'Used at',
  },

  about: {
    metaTitle: `About · ${name}`,
    description:
      'About Matthew Beardmore: Senior Salesforce Developer in Staffordshire, UK. Profile, education and interests.',
    label: 'Sheet 04',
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
  },

  contact: {
    metaTitle: `Contact · ${name}`,
    description: 'Contact Matthew Beardmore, Senior Salesforce Developer, by email.',
    label: 'Sheet 05',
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
  },

  notFound: {
    metaTitle: `Off the map · ${name}`,
    description: 'Page not found.',
    label: 'Sheet not found',
    heading: 'Off the map',
    lede: 'This page isn’t on any of the sheets.',
    link: 'Back to Sheet 01',
  },
};
