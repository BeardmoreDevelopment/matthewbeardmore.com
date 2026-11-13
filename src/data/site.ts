// All copy for the site lives here. Edit wording in this file; markup is in src/components.

export interface Role {
  /** Short map-style reference shown above the employer, e.g. "HL · 2026". */
  ref: string;
  employer: string;
  title: string;
  dates: string;
  points: string[];
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface Grade {
  grade: string;
  subject: string;
}

export const site = {
  name: 'Matthew Beardmore',
  url: 'https://matthewbeardmore.com/',
  title: 'Matthew Beardmore · Senior Salesforce Developer',
  description:
    'Matthew Beardmore is a Senior Salesforce Developer based in Staffordshire, UK. Integration frameworks, Apex architecture and engineering team leadership.',
  email: 'me@matthewbeardmore.com',
  emailButton: 'Email me',
  skipLink: 'Skip to content',
  location: 'Staffordshire, UK · Remote',

  nav: [
    { label: 'Experience', href: '#experience' },
    { label: 'Skills', href: '#skills' },
    { label: 'Contact', href: '#contact' },
  ],

  hero: {
    label: 'Sheet 01 · Staffordshire, UK · Remote',
    heading: 'Senior Salesforce Developer',
    lede: 'I build integration frameworks and Apex systems that hold up at enterprise scale, and lead the teams around them.',
  },

  legend: {
    title: 'Legend',
    route: 'Career route',
    role: 'Role',
    current: 'Current position',
  },

  experience: {
    label: 'Sheet 02',
    title: 'Experience',
    // Newest first. The first role is marked as the current position.
    roles: [
      {
        ref: 'HL · 2026',
        employer: 'Hargreaves Lansdown',
        title: 'Senior Salesforce Developer',
        dates: 'Jan 2026 – present',
        points: [
          'Led the rollout of AI.',
          'Designed and built the practice’s inbound and outbound integration framework, standardising how Salesforce connects to external systems.',
          'Architected the data-access layer for off-platform data, where Salesforce is not the system of record.',
          'Set Apex and LWC standards on the Controller–Service–Selector pattern and led architecture decisions for the Salesforce practice.',
        ],
      },
      {
        ref: 'CE · 2024',
        employer: 'Certinia',
        title: 'Engineering Team Leader',
        dates: 'Oct 2024 – Jan 2026',
        points: [
          'Led an engineering team, mentoring engineers and giving architectural guidance across teams on scalability, compatibility and reusability.',
          'Co-architected bulk resource matching: 2,000+ work items matched in minutes with Queueable Apex.',
          'Helped design an org-wide async management service with load balancing, cancellation and a monitoring UI.',
          'Managed service pack releases for Salesforce’s largest ISV product and built new Jenkins CI/CD pipelines for them.',
        ],
      },
      {
        ref: 'CE · 2023',
        employer: 'Certinia',
        title: 'Software Engineer',
        dates: 'Mar 2023 – Oct 2024',
        points: [
          'Rewrote the PSA skills flow in LWC for one of Certinia’s largest customers; its shared components now serve tens of thousands of users daily.',
          'Co-created an off-platform resource-matching engine with Python, AWS and vector databases, returning near real-time matches.',
          'Built internal DevOps tooling and Jenkins pipelines for org creation, testing and deployment.',
          'Mentored new developers on PSA and reinforced coding standards.',
        ],
      },
      {
        ref: 'CE · 2022',
        employer: 'Certinia',
        title: 'Associate Software Engineer',
        dates: 'Aug 2022 – Mar 2023',
        points: [
          'Delivered in a small, managerless team, introducing methodologies still in use today.',
          'Learned the product quickly to deliver customer-critical features for a key client under deadline pressure.',
        ],
      },
      {
        ref: 'OTB · 2022',
        employer: 'Self-employed / OTB Vendors',
        title: 'Full Stack Developer',
        dates: 'Jan 2022 – Oct 2023',
        points: [
          'Rescued an abandoned project and launched it to market within 18 months, managing delivery, stakeholders and recruitment.',
          'Developed a whistleblowing web application, balancing MVP speed against cost.',
          'Built the Flask backend and lightweight UI for the BoxBar beer-vending machine: monitoring, payments and error handling.',
        ],
      },
    ] satisfies Role[],
  },

  skills: {
    label: 'Sheet 03',
    title: 'Skills',
    groups: [
      {
        name: 'Salesforce Engineering',
        items: [
          'Apex',
          'Lightning Web Components',
          'Flow and code-based automation',
          'Async patterns (Queueable, Future, Batch)',
          'Service pack and release management',
          'Salesforce security standards',
          'Salesforce DX',
        ],
      },
      {
        name: 'Integration',
        items: [
          'REST APIs',
          'Inbound and outbound integration frameworks',
          'Off-platform data access',
          'Python APIs',
          'AWS (ECS, Lambda, Fargate)',
        ],
      },
      {
        name: 'Architecture & Development',
        items: [
          'Scalable system design',
          'Controller–Service–Selector pattern',
          'Vector databases (Milvus, Neo4j)',
          'Caching strategies',
          'Performance optimisation',
        ],
      },
      {
        name: 'DevOps & Tooling',
        items: [
          'CI/CD (Jenkins, GitHub)',
          'Automated testing',
          'Packaging and deployments',
          'Flask, ExpressJS, Node.js',
          'PostgreSQL',
        ],
      },
      {
        name: 'Collaboration',
        items: [
          'Technical mentorship',
          'Code review',
          'Cross-team architecture',
          'Stakeholder engagement',
          'Technical documentation',
        ],
      },
    ] satisfies SkillGroup[],
  },

  education: {
    label: 'Sheet 04',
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
    label: 'Sheet 05',
    title: 'Off the clock',
    hobbies: ['Rugby', 'Wine tasting', 'Powerlifting', 'Hiking'],
  },

  contact: {
    label: 'Sheet 06',
    title: 'Contact',
    line: 'Email is the best way to reach me.',
    contractor: {
      label: 'Need a contractor?',
      linkText: 'beardmoredevelopment.com',
      href: 'https://beardmoredevelopment.com',
    },
  },
};
