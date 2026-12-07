export interface ProjectScreen {
  label: string;
  src: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  liveUrl: string;
  summary: string;
  highlights: string[];
  stack: string[];
  screens: ProjectScreen[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'concepthub',
    index: '01',
    title: 'ConceptHub',
    category: 'DSA Visual Learning Platform',
    year: '2026',
    liveUrl: 'https://multi-disciplinary-interactive-visu.vercel.app/',
    summary:
      'Browser-based interactive platform breaking down Data Structures & Algorithms through step-by-step visualizers, playback controls, and structured concept guides.',
    highlights: [
      '23 interactive DSA topics across sorting, linked lists, hashing, trees, and graphs',
      'Step-by-step execution controls (Play, Step, Speed) paired with Learn & Steps drawers',
      'Zero-backend client architecture built for instant in-browser exploration',
    ],
    stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'HTML5 Canvas', 'WASM'],
    screens: [
      {
        label: 'Quick Sort',
        src: '/projects/dsa-quicksort.png',
        caption: 'Partition scan & swap visualizer with 5-step execution breakdown.',
      },
      {
        label: 'Linked Lists',
        src: '/projects/dsa-linked-lists.png',
        caption: 'Node-and-pointer splicing animation paired with structured Learn notes.',
      },
      {
        label: 'Hash Maps',
        src: '/projects/dsa-hash-maps.png',
        caption: '5-bucket hash table illustrating collision resolution via chaining.',
      },
    ],
  },
  {
    id: 'lm-certification',
    index: '02',
    title: 'LM Certification',
    category: 'Legal Metrology Verification Platform',
    year: '2026',
    liveUrl: 'https://sih-seven-dun.vercel.app/',
    summary:
      'Full-stack Smart India Hackathon platform digitizing weighing-instrument registration, statutory tolerance verification, multi-role approvals, and QR-verified e-certificates.',
    highlights: [
      'Role-based access control across Business Owner, LMO, GATC Reviewer, and Super Admin',
      'Automated tolerance decision engine with cryptographic QR PDF certificates',
      'Public /verify registry portal and immutable admin audit logs for every state transition',
    ],
    stack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Supabase', 'RBAC'],
    screens: [
      {
        label: 'Owner Portal',
        src: '/projects/sih-owner-dashboard.png',
        caption: 'Authenticated dashboard tracking registered instruments and active applications.',
      },
      {
        label: 'GATC Review',
        src: '/projects/sih-gatc-portal.png',
        caption: 'Escalation and certificate issuance queue for Govt. Approved Test Centres.',
      },
      {
        label: 'QR Verify',
        src: '/projects/sih-verify-valid.png',
        caption: 'Public certificate authenticity check returning live registry status.',
      },
      {
        label: 'Audit Logs',
        src: '/projects/sih-admin-audit.png',
        caption: 'Super Admin audit trail logging creation, assignment, tests, and decisions.',
      },
    ],
  },
];
