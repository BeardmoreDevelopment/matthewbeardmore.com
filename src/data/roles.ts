// Work history, newest first. Each role gets its own page at /experience/<slug>/.
// Points are the CV's bullets, with customer names generalised.
import type { Figure } from './site';

export interface Role {
  slug: string;
  /** Short map-style reference, e.g. "HL · 2026". */
  ref: string;
  employer: string;
  title: string;
  dates: string;
  location: string;
  /** One line for the summary cards. */
  summary: string;
  /** One or two sentences at the top of the role page. */
  overview: string;
  points: string[];
  /** The role page's file name in the editor, e.g. "HargreavesLansdown.cls". */
  file: string;
  /** The ASCII model beside the role, chosen to reflect the work in `points`. */
  figure: Figure;
}

export const roles: Role[] = [
  {
    slug: 'hargreaves-lansdown',
    ref: 'HL · 2026',
    employer: 'Hargreaves Lansdown',
    title: 'Senior Salesforce Developer',
    dates: 'Jan 2026 – present',
    location: 'Remote',
    summary: 'Integration framework, off-platform data access, Apex and LWC standards, and architecture decisions.',
    overview:
      'I set the technical direction for the Salesforce practice: how it integrates with other systems, how Apex and LWC are written, and how changes are reviewed.',
    points: [
      'Designed and built the practice’s inbound and outbound integration framework, standardising how Salesforce connects to external systems and services.',
      'Architected the core CRUD data-access layer for off-platform data sources where Salesforce is not the system of record, keeping the platform performant, secure and maintainable.',
      'Established Apex and LWC best-practice guidelines built on the Controller–Service–Selector pattern with an emphasis on simplicity (KISS), reinforced through code reviews.',
      'Built a suite of shared, reusable UI components that reduced developer training time and accelerated delivery of new features.',
      'Led technical architecture decisions for the Salesforce practice, documenting designs and guiding both technical and non-technical stakeholders.',
      'Led the rollout of AI.',
    ],
    file: 'HargreavesLansdown.cls',
    figure: {
      model: 'rest',
      name: 'integration.model',
      caption: 'Requests leave the org with a verb, pass through one framework, and come back with a status.',
      alt: 'ASCII model of a cloud sending GET and POST requests through an integration framework to external systems, services and off-platform data',
      labels: ['SALESFORCE', 'INTEGRATION', 'FRAMEWORK', 'EXTERNAL SYSTEMS', 'SERVICES', 'OFF-PLATFORM DATA'],
    },
  },
  {
    slug: 'certinia-engineering-team-leader',
    ref: 'CE · 2024',
    employer: 'Certinia',
    title: 'Engineering Team Leader',
    dates: 'Oct 2024 – Jan 2026',
    location: 'Remote',
    summary: 'Led an engineering team; bulk resource matching, async services and service pack releases.',
    overview:
      'I led an engineering team at Certinia, mentoring engineers and giving architectural guidance across teams, while staying hands-on with bulk and asynchronous processing and with the product’s releases.',
    points: [
      'Led an engineering team, mentoring its engineers and giving architectural guidance across teams on scalability, compatibility and reusability.',
      'Co-architected a bulk resource-matching system in Queueable Apex that matches 2,000+ work items and returns results in minutes.',
      'Helped design and implement an org-wide async management service with load balancing across packages, dependent async handling, cancellation support and a monitoring UI.',
      'Managed service pack releases for one of the largest ISV products on the Salesforce platform, coordinating testing, builds and customer communications within strict packaging restrictions, and created new Jenkins CI/CD pipelines to improve automation.',
      'Rewrote a complex Lightning Web Component to follow best practices, simplifying messaging channels and adding caching for faster data fetches.',
      'Built a new LWC from scratch for contact work-history tracking, using Bryntum and Lightning components to support search and lazy loading.',
    ],
    file: 'CertiniaTeamLeader.cls',
    figure: {
      model: 'queue',
      name: 'queue.model',
      caption: 'Queueable jobs moving through lanes: queued, running, done.',
      alt: 'ASCII model of jobs moving along three lanes from queued to running to done',
      labels: ['QUEUED', 'RUNNING', 'DONE'],
    },
  },
  {
    slug: 'certinia-software-engineer',
    ref: 'CE · 2023',
    employer: 'Certinia',
    title: 'Software Engineer',
    dates: 'Mar 2023 – Oct 2024',
    location: 'Remote',
    summary: 'Rebuilt the PSA skills flow in LWC; off-platform matching engine; DevOps tooling.',
    overview:
      'As a Software Engineer at Certinia I worked on its Professional Services Automation (PSA) product, across Lightning Web Components, an off-platform matching engine and internal DevOps tooling, and mentored new developers.',
    points: [
      'Rewrote the entire skills flow of the Professional Services Automation (PSA) product in LWC for one of Certinia’s largest customers, to best-practice accessibility standards. The shared components I built for it went on to serve tens of thousands of users a day.',
      'Co-created an off-platform resource-matching engine callable from Salesforce orgs, combining Python, AWS, vector databases and mathematical scoring algorithms to deliver near real-time matches.',
      'Developed internal DevOps tooling to streamline org creation and deployment (provisioning users, managing translations and automating managed and unmanaged deployments), including Jenkins pipelines for org testing and deployments.',
      'Partnered with UX and Product early in the lifecycle to avoid technical constraints and reduce rework.',
      'Mentored new developers on PSA, providing technical onboarding and reinforcing coding standards.',
    ],
    file: 'CertiniaEngineer.cls',
    figure: {
      model: 'page',
      name: 'page.model',
      caption: 'A Lightning page assembling itself from shared component tiles.',
      alt: 'ASCII model of a page assembling from component tiles',
    },
  },
  {
    slug: 'certinia-associate-software-engineer',
    ref: 'CE · 2022',
    employer: 'Certinia',
    title: 'Associate Software Engineer',
    dates: 'Aug 2022 – Mar 2023',
    location: 'Harrogate',
    summary: 'Customer-critical features in a small, managerless team.',
    overview: 'My first role at Certinia, based in Harrogate, in a small team without a manager.',
    points: [
      'Delivered in a small, managerless team, introducing ways of working that the team kept.',
      'Rapidly gained product knowledge to deliver customer-critical features under deadline pressure for a key client.',
    ],
    file: 'CertiniaAssociate.cls',
    figure: {
      model: 'team',
      name: 'team.model',
      caption: 'A small team of peers, with nobody above them.',
      alt: 'ASCII model of four connected nodes turning as a group',
      labels: ['Harrogate'],
    },
  },
  {
    slug: 'otb-vendors',
    ref: 'OTB · 2022',
    employer: 'Self-employed / OTB Vendors',
    title: 'Full Stack Developer',
    dates: 'Jan 2022 – Oct 2023',
    location: 'Remote',
    summary: 'Took an abandoned project to market; a whistleblowing web application; a Flask backend.',
    overview:
      'Self-employed full stack development, covering delivery end to end: backend, UI, stakeholders and recruitment. From August 2022 it ran alongside my role at Certinia.',
    points: [
      'Rescued an abandoned project and took it to market within 18 months, managing technical delivery, stakeholder engagement and recruitment.',
      'Developed a whistleblowing web application, balancing MVP speed with cost constraints.',
      'Built the Flask backend and lightweight UI for the BoxBar beer-vending machine project, covering monitoring, payments and error handling.',
    ],
    file: 'OtbVendors.py',
    figure: {
      model: 'vending',
      name: 'boxbar.model',
      caption: 'A Flask backend talking to a vending machine: monitoring, payments and errors.',
      alt: 'ASCII model of a server exchanging messages with a vending machine',
      labels: ['FLASK', 'BOXBAR', 'monitoring', 'payments', 'errors'],
    },
  },
];

export const rolePath = (role: Role) => `/experience/${role.slug}/`;
