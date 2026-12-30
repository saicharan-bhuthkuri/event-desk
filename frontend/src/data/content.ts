export interface AttendeeRecord {
  id: string;
  name: string;
  email: string;
  ticket: 'General' | 'VIP' | 'Speaker' | 'Online';
  status: 'Checked In' | 'Confirmed';
  desk: string;
  time: string;
}

export interface ScheduleSession {
  id: string;
  time: string;
  title: string;
  host: string;
  location: string;
  status: 'In Progress' | 'Up Next' | 'Later';
}

export interface RunbookStep {
  id: string;
  phase: string;
  timeWindow: string;
  title: string;
  summary: string;
  checklist: string[];
}

export interface ComparisonPoint {
  area: string;
  before: string;
  withDesk: string;
}

export interface UseCaseItem {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  icon: 'graduationCap' | 'building' | 'presentation' | 'globe';
}

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  highlighted?: boolean;
  badge?: string;
  features: string[];
  ctaText: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const CONTACT_EMAIL = 'event.desk.official@gmail.com';

export const INITIAL_ATTENDEES: AttendeeRecord[] = [
  {
    id: 'ED-014',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    ticket: 'VIP',
    status: 'Checked In',
    desk: 'Main Entrance',
    time: '09:05 AM',
  },
  {
    id: 'ED-015',
    name: 'Neha Sharma',
    email: 'neha.sharma@example.com',
    ticket: 'Speaker',
    status: 'Checked In',
    desk: 'Speaker Desk',
    time: '09:12 AM',
  },
  {
    id: 'ED-016',
    name: 'Daniel Brooks',
    email: 'daniel.brooks@example.com',
    ticket: 'General',
    status: 'Confirmed',
    desk: 'North Gate',
    time: 'Pending',
  },
  {
    id: 'ED-017',
    name: 'Sana Kapoor',
    email: 'sana.kapoor@example.com',
    ticket: 'Online',
    status: 'Checked In',
    desk: 'Online Lobby',
    time: '09:18 AM',
  },
  {
    id: 'ED-018',
    name: 'Liam O’Connor',
    email: 'liam.oconnor@example.com',
    ticket: 'General',
    status: 'Confirmed',
    desk: 'Main Entrance',
    time: 'Pending',
  },
];

export const SCHEDULE_SESSIONS: ScheduleSession[] = [
  {
    id: 's1',
    time: '09:30 – 10:15',
    title: 'Welcome & Opening Briefing',
    host: 'Organizing Team',
    location: 'Main Hall',
    status: 'In Progress',
  },
  {
    id: 's2',
    time: '10:30 – 11:30',
    title: 'Workshop Track A: Operations & Logistics',
    host: 'Neha Sharma',
    location: 'Room 201',
    status: 'Up Next',
  },
  {
    id: 's3',
    time: '11:45 – 12:30',
    title: 'Live Q&A (On-Site & Streamed)',
    host: 'Panel Hosts',
    location: 'Auditorium + Online',
    status: 'Later',
  },
];

export const RUN_SHEET_ITEMS = [
  { id: 'r1', label: 'Confirm entrance desk tablets & QR scanners', owner: 'Desk Lead', done: true },
  { id: 'r2', label: 'Verify speaker slide decks in Main Hall', owner: 'AV Team', done: true },
  { id: 'r3', label: 'Share online lobby link with remote attendees', owner: 'Host', done: false },
  { id: 'r4', label: 'Review lunch break capacity & overflow room', owner: 'Ops Lead', done: false },
];

export const COMPARISON_POINTS: ComparisonPoint[] = [
  {
    area: 'Registrations',
    before: 'Multiple form links, duplicate rows, and manual email replies.',
    withDesk: 'One clean registration list with instant participant status.',
  },
  {
    area: 'Schedules',
    before: 'Outdated PDFs and room changes buried in group chats.',
    withDesk: 'A live shared agenda every organizer and desk sees immediately.',
  },
  {
    area: 'Check-Ins',
    before: 'Printed sheets, slow name lookups, and long entrance queues.',
    withDesk: 'Fast search and QR check-in from any phone, tablet, or laptop.',
  },
  {
    area: 'Coordination',
    before: 'Scattered messages across teams with no clear ownership.',
    withDesk: 'One operations hub tracking arrivals, tasks, and live updates.',
  },
];

export const RUNBOOK_STEPS: RunbookStep[] = [
  {
    id: 'before',
    phase: '01 · Setup',
    timeWindow: 'Before the event',
    title: 'Publish registration and build your schedule',
    summary:
      'Set up attendee categories, add sessions and rooms, and assign desk access to your team—all in one place.',
    checklist: [
      'Create participant registration fields',
      'Add sessions, timings, and room assignments',
      'Invite volunteers and desk coordinators',
    ],
  },
  {
    id: 'doors',
    phase: '02 · Check-In',
    timeWindow: 'Doors open',
    title: 'Welcome guests without entrance bottlenecks',
    summary:
      'Every desk sees the same live directory. Mark arrivals in a tap, look up walk-ins fast, and track turnout in real time.',
    checklist: [
      'Scan QR passes or search by name/email',
      'Tag VIPs, speakers, and staff arrivals',
      'Monitor on-site and online counts together',
    ],
  },
  {
    id: 'live',
    phase: '03 · Live Ops',
    timeWindow: 'During sessions',
    title: 'Keep schedules and teams synchronized',
    summary:
      'Adjust timings, update room status, and coordinate tasks on the spot without sending everyone hunting for a new file.',
    checklist: [
      'See active and upcoming sessions at a glance',
      'Track shared checklists across desks',
      'Log quick updates for the organizing team',
    ],
  },
  {
    id: 'wrap',
    phase: '04 · Wrap-Up',
    timeWindow: 'After close',
    title: 'Close out with clean attendance records',
    summary:
      'No late-night spreadsheet cleanup. Review final turnout, no-shows, and session activity directly from your hub.',
    checklist: [
      'Export clean attendee & check-in summaries',
      'Compare registered vs. checked-in counts',
      'Save your setup as a template for next time',
    ],
  },
];

export const USE_CASES: UseCaseItem[] = [
  {
    id: 'campus',
    title: 'College & Campus Events',
    description:
      'Coordinate fests, hackathons, seminars, and student clubs without losing track of hundreds of signups.',
    highlights: ['Volunteer desk access', 'Fast badge check-in'],
    icon: 'graduationCap',
  },
  {
    id: 'conferences',
    title: 'Conferences & Summits',
    description:
      'Keep multi-track agendas, speaker arrivals, and multiple entrance desks running smoothly all day.',
    highlights: ['Multi-room schedules', 'VIP & speaker tagging'],
    icon: 'building',
  },
  {
    id: 'workshops',
    title: 'Workshops & Meetups',
    description:
      'Run clean, repeatable registration and attendance tracking for local sessions, training, and community events.',
    highlights: ['Quick 10-minute setup', 'Simple attendee export'],
    icon: 'presentation',
  },
  {
    id: 'hybrid',
    title: 'Online & Hybrid Desks',
    description:
      'Manage remote participants alongside in-person guests from the exact same organized hub.',
    highlights: ['Unified guest list', 'Live activity tracking'],
    icon: 'globe',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For small workshops, clubs, and single-day meetups.',
    monthlyPrice: 25,
    annualPrice: 20,
    features: [
      'Up to 3 active events',
      'Up to 300 attendees per event',
      'Registration list & QR check-in',
      'Shared event schedule',
      'Email support',
    ],
    ctaText: 'Start with Starter',
  },
  {
    id: 'standard',
    name: 'Standard',
    tagline: 'For regular organizers running multi-desk events.',
    monthlyPrice: 59,
    annualPrice: 48,
    highlighted: true,
    badge: 'Recommended',
    features: [
      'Unlimited events',
      'Up to 2,000 attendees per event',
      'Multi-track schedules & rooms',
      'Unlimited check-in desks & staff',
      'Live run-sheet & activity feed',
      'Clean CSV exports & priority support',
    ],
    ctaText: 'Get Standard',
  },
  {
    id: 'team',
    name: 'Organization',
    tagline: 'For institutions, agencies, and large annual summits.',
    monthlyPrice: 129,
    annualPrice: 104,
    features: [
      'Unlimited attendees & hubs',
      'Custom roles & desk permissions',
      'On-site & online desk workflows',
      'Reusable event templates',
      'Dedicated onboarding support',
    ],
    ctaText: 'Talk to Us',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does Event Desk work for both on-site and online events?',
    answer:
      'Yes. You can manage physical entrance desks, online participant lobbies, or hybrid events together in one workspace with a single attendee directory.',
  },
  {
    question: 'Do attendees need to install an app?',
    answer:
      'No. Event Desk runs right in the browser on phones, tablets, and laptops. Organizers can check guests in by searching their name or scanning their pass.',
  },
  {
    question: 'Can volunteers help with check-ins without editing everything?',
    answer:
      'Yes. You can share desk access so staff and volunteers handle arrivals and view the schedule without changing your main event settings.',
  },
  {
    question: 'How do I get started or ask a question?',
    answer:
      'Send us a message using the contact section below or email event.desk.official@gmail.com directly and our team will get back to you.',
  },
];
