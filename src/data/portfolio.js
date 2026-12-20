/**
 * Editable portfolio content for Chahat.
 * Strictly grounded in verified information.
 */

export const SOCIAL_LINKS = {
  github: 'https://github.com/ChahatDahiya',
  linkedin: 'https://www.linkedin.com/in/chahatdahiya21',
  email: 'official.chahat21@gmail.com',
  mailto: 'mailto:official.chahat21@gmail.com',
};

export const PROFILE = {
  name: 'CHAHAT',
  tagline: 'Building at the intersection of Technology, Ideas & Impact.',
  role: 'Computer Science & Artificial Intelligence Student',
  institution: 'Rishihood University',
  yearLabel: 'First-Year B.Tech',
  identityLine: 'A Technologist. A Builder. A Thinker. A Speaker.',
  identityPillars: ['Technologist', 'Builder', 'Thinker', 'Speaker'],
  photoPath: './images/chahat-portrait.jpg',
  photoAlt: 'Portrait of Chahat',
  aboutParagraphs: [
    'I am a Computer Science and Artificial Intelligence student interested in building meaningful technology, exploring new ideas, and solving problems.',
    'I enjoy working at the intersection of technology, innovation, leadership, and communication. Whether exploring an idea, developing a product, leading a team, or representing a country in a debate, I enjoy understanding different perspectives and turning ideas into meaningful action.',
  ],
};

export const SECTIONS = [
  { id: 'home', label: 'Home', index: '00', progress: 0.0 },
  { id: 'about', label: 'About', index: '01', progress: 0.14 },
  { id: 'projects', label: 'Projects', index: '02', progress: 0.34 },
  { id: 'experience', label: 'Experience', index: '03', progress: 0.54 },
  { id: 'mun', label: 'MUN', index: '04', progress: 0.68 },
  { id: 'achievements', label: 'Achievements', index: '05', progress: 0.80 },
  { id: 'skills', label: 'Skills', index: '06', progress: 0.90 },
  { id: 'contact', label: 'Contact', index: '07', progress: 1.0 },
];

export const PROJECTS = [
  {
    id: 'nudge-ai',
    number: '01',
    name: 'NUDGE AI',
    category: 'AI | Opportunity Intelligence | Product Building',
    summary:
      'An AI-powered opportunity intelligence platform connecting information across digital sources to help users discover relevant opportunities.',
    usp: 'The Opportunity Graph',
    problem:
      'Valuable opportunities are scattered across separate platforms, creating information fragmentation that makes it difficult to notice what actually matters.',
    solution:
      'Connects LinkedIn, Gmail, and GitHub into a unified Opportunity Graph that links user context and incoming information with relevant opportunities.',
    userValue:
      'Makes opportunity discovery contextual and coherent instead of requiring manual tracking across disconnected feeds and inboxes.',
    contribution:
      'Product concept and Opportunity Graph framing focused on connecting user context with fragmented opportunity sources.',
    sources: [
      { label: 'LinkedIn', href: SOCIAL_LINKS.linkedin, color: '#76C7FF' },
      { label: 'Gmail', href: SOCIAL_LINKS.mailto, color: '#2979FF' },
      { label: 'GitHub', href: SOCIAL_LINKS.github, color: '#76C7FF' },
    ],
    technologiesNote: 'Explore connected profiles via the hyperlinks above.',
    links: [
      { label: 'GitHub', href: SOCIAL_LINKS.github },
      { label: 'LinkedIn', href: SOCIAL_LINKS.linkedin },
    ],
  },
  {
    id: 'margsync',
    number: '02',
    name: 'MARGSYNC',
    category: 'Mobility | Public Transportation | Problem Solving',
    summary:
      'A public transportation assistance platform designed to make urban mobility more accessible.',
    usp: 'Connected Urban Mobility',
    problem:
      'Navigating public transport — especially in unfamiliar cities — is challenging when bus details, traffic updates, and service disruptions are hard to access.',
    solution:
      'Brings together bus and traffic information, helps riders find suitable buses and routes, and supports community reporting of accidents, delays, and service disruptions.',
    userValue:
      'Gives commuters clearer route visibility and more reliable situational awareness when travelling across urban transit networks.',
    contribution:
      'Problem definition and solution design centred on accessible transit information and rider disruption reporting.',
    sources: [
      { label: 'Routes', href: null, color: '#76C7FF' },
      { label: 'Bus & Traffic Info', href: null, color: '#2979FF' },
      { label: 'Disruption Reports', href: null, color: '#76C7FF' },
    ],
    technologiesNote: 'Confirmed tech stack & live demo links can be added here once finalised.',
    links: [],
  },
];

export const EXPERIENCES = [
  {
    id: 'global-youth-summit',
    organization: 'GLOBAL YOUTH SUMMIT',
    role: 'Media Strategy Lead',
    tag: 'Media & Brand Strategy',
    accent: '#76C7FF',
    highlights: [
      'Media strategy and promotional planning.',
      'Social media communication and content strategy.',
      'Promotional creatives and communication materials.',
      'Campaign planning, audience engagement, and event promotion.',
      'Brand consistency and digital presence.',
    ],
  },
  {
    id: 'illuminate-iitb',
    organization: 'ILLUMINATE IIT BOMBAY × IGNITRONS',
    role: 'Student Coordinator, Rishihood University',
    tag: 'Event Execution & Leadership',
    accent: '#2979FF',
    highlights: [
      'Coordinated a six-hour workshop in collaboration with IIT Bombay.',
      'Supported event planning, participant coordination, and on-ground execution.',
      'Anchored alongside another student coordinator.',
      'Worked with Professor Durgamohan Musunurri and the organising team.',
    ],
  },
];

export const MUN_ROLES = [
  {
    id: 'gismun-6',
    conference: 'GISMUN 6.0',
    role: 'Vice Chairperson',
    committee: 'United Nations Human Rights Council (UNHRC)',
    accent: '#76C7FF',
  },
  {
    id: 'draven-sg',
    conference: 'DRAVEN MUN, Rishihood University',
    role: 'Secretary-General',
    committee: 'Executive Secretariat',
    accent: '#2979FF',
  },
  {
    id: 'draven-vc',
    conference: 'DRAVEN MUN, Rishihood University',
    role: 'Vice Chairperson',
    committee: 'United Nations Human Rights Council (UNHRC)',
    accent: '#76C7FF',
  },
];

export const MUN_SPEAKING = {
  heading: 'THE ART OF SPEAKING. THE POWER OF IDEAS.',
  body:
    'Beyond technology, I am drawn to diplomacy, international relations, and the art of persuasion. Debating and public speaking allow me to explore perspectives, articulate ideas, negotiate viewpoints, and communicate with confidence. Through MUN, I have had opportunities to facilitate discussions and lead committee proceedings.',
  traits: [
    'Public Speaking',
    'Debating',
    'Negotiation',
    'Critical Thinking',
    'Diplomatic Communication',
    'Committee Management',
    'Leadership',
    'Articulation',
  ],
};

export const ACHIEVEMENTS = [
  {
    id: 'ai-olympiad',
    title: 'National AI Olympiad',
    subtitle: 'AIR 99',
    issuer: 'Accenture',
    type: 'Recognition',
    accent: '#76C7FF',
  },
  {
    id: 'nec-finalist',
    title: 'NEC Finalist',
    subtitle: 'National Entrepreneurship Challenge',
    issuer: 'E-Cell IIT Bombay',
    type: 'Finalist',
    accent: '#76C7FF',
  },
  {
    id: 'linkedin-101',
    title: 'LinkedIn 101: Professional Networking Skills',
    subtitle: 'Certification',
    issuer: 'Social House Learning',
    type: 'Certification',
    accent: '#2979FF',
  },
  {
    id: 'pr-marketing',
    title: 'PR & Marketing Workshop',
    subtitle: 'Workshop',
    issuer: 'Social House Learning',
    type: 'Workshop',
    accent: '#2979FF',
  },
  {
    id: 'content-it',
    title: 'Content Creation & IT Workshop',
    subtitle: 'Workshop',
    issuer: 'Social House Learning',
    type: 'Workshop',
    accent: '#2979FF',
  },
];

export const SKILL_CLUSTERS = [
  {
    id: 'programming',
    name: 'Programming',
    description: 'Core languages for analysis and problem-solving.',
    color: '#76C7FF',
    skills: ['Python', 'SQL'],
  },
  {
    id: 'data-analysis',
    name: 'Data Analysis',
    description: 'Working from raw data toward structured insights.',
    color: '#2979FF',
    skills: [
      'Data Collection',
      'Data Cleaning & Preprocessing',
      'Data Validation',
      'Data Quality Checks',
      'Exploratory Data Analysis',
      'Pattern & Trend Analysis',
    ],
  },
  {
    id: 'visualisation',
    name: 'Visualisation & Reporting',
    description: 'Turning analytical findings into clear communication.',
    color: '#76C7FF',
    skills: ['Power BI', 'Reports & Dashboards', 'Technical Documentation'],
  },
  {
    id: 'tools',
    name: 'Tools',
    description: 'Everyday workflow, versioning, and productivity environment.',
    color: '#76C7FF',
    skills: ['Git', 'GitHub', 'Terminal', 'Microsoft Excel', 'Microsoft Office'],
  },
  {
    id: 'core-strengths',
    name: 'Core Strengths',
    description: 'Human, strategic, and leadership capabilities.',
    color: '#2979FF',
    skills: [
      'Problem Solving',
      'Product Thinking',
      'Public Speaking',
      'Debating',
      'Leadership',
      'Communication',
      'Event Coordination',
      'Strategic Thinking',
    ],
  },
];

export const CONTACT = {
  heading: "HAVE AN IDEA? LET'S BUILD SOMETHING.",
  body:
    'I am always open to exploring interesting ideas, collaborating on meaningful projects, and connecting with people who enjoy building things that matter.',
  footer: 'Designed & Built by Chahat.',
  links: [
    {
      id: 'email',
      label: 'Email',
      value: SOCIAL_LINKS.email,
      href: SOCIAL_LINKS.mailto,
      accent: '#76C7FF',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'linkedin.com/in/chahatdahiya21',
      href: SOCIAL_LINKS.linkedin,
      accent: '#2979FF',
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'github.com/ChahatDahiya',
      href: SOCIAL_LINKS.github,
      accent: '#76C7FF',
    },
  ],
};
