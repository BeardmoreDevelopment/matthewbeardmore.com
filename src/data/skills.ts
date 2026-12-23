// The five skill groups from the CV. `usedAt` lists role slugs (see roles.ts) where the CV shows the skill in use.

export interface SkillGroup {
  name: string;
  /** A sentence of context shown ahead of the list. */
  context: string;
  items: string[];
  usedAt: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    name: 'Salesforce Engineering',
    context:
      'Apex and Lightning Web Components are my core tools, used to build high-performance, bulk-processing and asynchronous systems that push platform limits.',
    items: [
      'Apex',
      'Lightning Web Components',
      'Flow and code-based automation',
      'Async patterns (Queueable, Future, Batch)',
      'Service pack and release management',
      'Salesforce security standards',
      'Salesforce DX',
    ],
    usedAt: ['hargreaves-lansdown', 'certinia-engineering-team-leader', 'certinia-software-engineer'],
  },
  {
    name: 'Integration',
    context:
      'I build integration frameworks that connect Salesforce to external systems via REST APIs, and off-platform services that Salesforce orgs can call.',
    items: [
      'REST APIs',
      'Inbound and outbound integration frameworks',
      'Off-platform data access',
      'Python APIs',
      'AWS (ECS, Lambda, Fargate)',
    ],
    usedAt: ['hargreaves-lansdown', 'certinia-software-engineer'],
  },
  {
    name: 'Architecture & Development',
    context:
      'I design for scale and for maintainability: clear patterns, caching where it speeds things up, and an emphasis on simplicity.',
    items: [
      'Scalable system design',
      'Controller–Service–Selector pattern',
      'Vector and graph databases (Milvus, Neo4j)',
      'Caching strategies',
      'Performance optimisation',
    ],
    usedAt: ['hargreaves-lansdown', 'certinia-engineering-team-leader', 'certinia-software-engineer'],
  },
  {
    name: 'DevOps & Tooling',
    context:
      'A strong DevOps background across CI/CD pipelines, packaging and release management, plus web stacks outside Salesforce.',
    items: [
      'CI/CD (Jenkins, GitHub)',
      'Automated testing',
      'Packaging and deployments',
      'Flask, ExpressJS, Node.js',
      'PostgreSQL',
    ],
    usedAt: ['certinia-engineering-team-leader', 'certinia-software-engineer', 'otb-vendors'],
  },
  {
    name: 'Collaboration',
    context:
      'I raise quality through code review, mentoring and clear technical documentation, and translate business needs into pragmatic, maintainable platform design.',
    items: [
      'Technical mentorship',
      'Code review',
      'Cross-team architecture',
      'Stakeholder engagement',
      'Technical documentation',
    ],
    usedAt: [
      'hargreaves-lansdown',
      'certinia-engineering-team-leader',
      'certinia-software-engineer',
      'otb-vendors',
    ],
  },
];
