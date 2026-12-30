export type EventStatus = 'Upcoming' | 'Ongoing' | 'Past';
export type EventType = 'Hackathon' | 'Workshop' | 'FDP' | 'Program' | 'Summit';

export interface EventItem {
  slug: string;
  title: string;
  type: EventType;
  status: EventStatus;
  date: string;
  mode: 'On-Site' | 'Online' | 'Hybrid';
  location: string;
  fee: string;
  summary: string;
  bannerUrl?: string;
  pdfUrl?: string;
  pdfName?: string;
  whatsappGroupLink?: string;
  whatsappNotice?: string;
  declarationText?: string;
  problemStatements: { code: string; title: string; track: string }[];
  schedule: { time: string; activity: string; venue: string }[];
  rules: string[];
  prizes: { rank: string; reward: string }[];
}

export interface CircularItem {
  id: string;
  refNo: string;
  title: string;
  category: 'Announcement' | 'Schedule' | 'Results' | 'Guidelines';
  date: string;
  summary: string;
  body: string[];
}

export interface VerifiedCredential {
  id: string;
  kind: 'Certificate' | 'Offer Letter';
  holderName: string;
  email: string;
  program: string;
  roleOrAward: string;
  issuedDate: string;
  status: 'Valid' | 'Revoked';
  issuer: string;
}

export interface DemoUser {
  name: string;
  email: string;
  role: 'participant' | 'admin' | 'developer';
}

export const INITIAL_EVENTS: EventItem[] = [
  {
    slug: 'ignite-build-sprint-2027',
    title: 'Ignite Build Sprint 2027',
    type: 'Hackathon',
    status: 'Upcoming',
    date: 'Jan 24–25, 2027',
    mode: 'Hybrid',
    location: 'Main Innovation Hall + Online',
    fee: 'Free',
    summary:
      'A 24-hour product and engineering sprint bringing student builders and mentors together to solve real-world workflow challenges.',
    problemStatements: [
      { code: 'PS-01', title: 'Smart Check-In & Crowd Flow Assistant', track: 'Operations' },
      { code: 'PS-02', title: 'Automated Certificate & Credential Vault', track: 'Security' },
      { code: 'PS-03', title: 'Real-Time Volunteer Task Dispatcher', track: 'Campus Tech' },
    ],
    schedule: [
      { time: '09:00 AM', activity: 'Badge Check-In & Team Verification', venue: 'Gate A · Main Hall' },
      { time: '10:30 AM', activity: 'Opening Ceremony & Problem Briefing', venue: 'Auditorium' },
      { time: '02:00 PM', activity: 'Mentor Round 1 Checkpoints', venue: 'Labs 1–4 & Online' },
      { time: '11:00 AM (Day 2)', activity: 'Final Demo & Prize Distribution', venue: 'Main Stage' },
    ],
    rules: [
      'Teams may consist of 2 to 4 participants.',
      'All projects must be built during the official sprint window.',
      'Submission requires a working demo link and brief pitch deck.',
      'Participants must follow the Event Desk Code of Conduct.',
    ],
    prizes: [
      { rank: '1st Place', reward: 'Winner Trophy + Certificates + Internship Fast-Track' },
      { rank: '2nd Place', reward: 'Runner-Up Trophy + Certificates + Swag Kits' },
      { rank: 'Best Execution', reward: 'Special Jury Citation + Verified Badge' },
    ],
  },
  {
    slug: 'live-desk-operations-bootcamp',
    title: 'Live Desk Operations Bootcamp',
    type: 'Workshop',
    status: 'Ongoing',
    date: 'Dec 30, 2026',
    mode: 'Online',
    location: 'Event Desk Virtual Lobby',
    fee: 'Free',
    summary:
      'A hands-on training program covering registration pipelines, QR check-in desks, volunteer briefings, and clean post-event wrap-ups.',
    problemStatements: [
      { code: 'LAB-01', title: 'Setting Up Zero-Duplicate Intake Lists', track: 'Registration' },
      { code: 'LAB-02', title: 'Managing Multi-Gate Check-In Queues', track: 'Check-In' },
    ],
    schedule: [
      { time: '10:00 AM', activity: 'Live Lobby Check-In', venue: 'Online Room A' },
      { time: '10:30 AM', activity: 'Building Event Day Run Sheets', venue: 'Online Room A' },
      { time: '12:00 PM', activity: 'Q&A & Certificate Verification Walkthrough', venue: 'Main Stream' },
    ],
    rules: [
      'Join the virtual lobby 10 minutes before the session starts.',
      'Complete the attendance check to qualify for a participation certificate.',
      'Keep microphone muted during speaker presentations.',
    ],
    prizes: [
      { rank: 'Completion', reward: 'Verified Digital Participation Certificate' },
      { rank: 'Top Checklist', reward: 'Featured Template Slot in Event Desk' },
    ],
  },
  {
    slug: 'campus-fellowship-program-2026',
    title: 'Campus Fellowship Program 2026',
    type: 'Program',
    status: 'Past',
    date: 'Oct 10–Nov 15, 2026',
    mode: 'Hybrid',
    location: 'Partner Colleges + Online',
    fee: 'Free',
    summary:
      'A 5-week leadership and event operations fellowship awarding verified offer letters and completion certificates to student coordinators.',
    problemStatements: [
      { code: 'FP-01', title: 'Design a Reusable College Fest Desk Kit', track: 'Leadership' },
      { code: 'FP-02', title: 'Coordinate a 200+ Attendee Technical Seminar', track: 'Execution' },
    ],
    schedule: [
      { time: 'Week 1', activity: 'Orientation & Offer Letter Release', venue: 'Online' },
      { time: 'Week 3', activity: 'Mid-Program Review & Field Task', venue: 'Partner Campuses' },
      { time: 'Week 5', activity: 'Graduation & Certificate Issue', venue: 'Main Stream' },
    ],
    rules: [
      'Fellows must complete weekly coordination logs.',
      'Final certificates are issued with unique verification IDs.',
    ],
    prizes: [
      { rank: 'Graduates', reward: 'Verified Offer Letter + Completion Certificate' },
      { rank: 'Star Fellow', reward: 'Letter of Recommendation from Program Leads' },
    ],
  },
  {
    slug: 'hybrid-summit-showcase-2027',
    title: 'Hybrid Summit Showcase 2027',
    type: 'Summit',
    status: 'Upcoming',
    date: 'Feb 18, 2027',
    mode: 'On-Site',
    location: 'Central Convention Auditorium',
    fee: '$15',
    summary:
      'A single-day gathering of organizers, educators, and student leaders sharing live event playbooks, demos, and desk coordination stories.',
    problemStatements: [
      { code: 'SM-01', title: 'Streamlining Multi-Track Room Transitions', track: 'Keynote' },
      { code: 'SM-02', title: 'Verifiable Digital Credentials at Scale', track: 'Panel' },
    ],
    schedule: [
      { time: '09:00 AM', activity: 'Registration & Badge Pickup', venue: 'North Foyer' },
      { time: '10:00 AM', activity: 'Keynote: Calm Event Operations', venue: 'Grand Hall' },
      { time: '02:00 PM', activity: 'Showcase Booths & Networking', venue: 'Exhibition Wing' },
    ],
    rules: [
      'Carry your digital QR pass for express entrance check-in.',
      'Refund requests are honored up to 7 days before the event date.',
    ],
    prizes: [
      { rank: 'Attendee Perk', reward: 'Verified Summit Attendance Certificate' },
      { rank: 'Best Booth', reward: 'Community Spotlight Feature' },
    ],
  },
];

export const INITIAL_CIRCULARS: CircularItem[] = [
  {
    id: 'cir-1',
    refNo: 'ED/CIR/2026/042',
    title: 'Registrations Open for Ignite Build Sprint 2027',
    category: 'Announcement',
    date: 'Dec 28, 2026',
    summary:
      'Official announcement inviting student teams and builders to register for the upcoming 24-hour hybrid sprint.',
    body: [
      'Event Desk is pleased to open registrations for Ignite Build Sprint 2027, scheduled for January 24–25, 2027 in hybrid mode.',
      'Teams of 2 to 4 participants may submit their entries directly through the Events & Hackathons directory.',
      'All shortlisted teams will receive digital QR check-in passes and official confirmation notices prior to doors open.',
    ],
  },
  {
    id: 'cir-2',
    refNo: 'ED/CIR/2026/041',
    title: 'Certificate & Offer Letter Verification Guidelines',
    category: 'Guidelines',
    date: 'Dec 18, 2026',
    summary:
      'Updated verification procedure for colleges and employers checking issued Event Desk credentials online.',
    body: [
      'Every certificate and offer letter issued through Event Desk carries a unique alphanumeric Verification ID (e.g., ED-CERT-2026-1042 or ED-OFFER-2026-0881).',
      'Third parties can validate authenticity instantaneously on the public Verify page without logging in.',
      'If a credential does not appear or contains a spelling error, email event.desk.official@gmail.com with the Reference ID.',
    ],
  },
  {
    id: 'cir-3',
    refNo: 'ED/CIR/2026/039',
    title: 'Campus Fellowship Program 2026 — Final Results',
    category: 'Results',
    date: 'Nov 22, 2026',
    summary:
      'Official list summary announcing completion of Cohort 2026 and availability of verified digital certificates in the User Dashboard.',
    body: [
      'Following completion of the 5-week Campus Fellowship Program, all qualifying coordinators have been issued verified completion certificates.',
      'Participants may log in to their User Dashboard to download their offer letters and certificates immediately.',
    ],
  },
  {
    id: 'cir-4',
    refNo: 'ED/CIR/2026/037',
    title: 'Revised Schedule Notice — Live Desk Bootcamp',
    category: 'Schedule',
    date: 'Nov 10, 2026',
    summary:
      'Minor timing update for the Q&A and live QR walkthrough segment of the online operations bootcamp.',
    body: [
      'The closing Q&A and certificate verification walkthrough has been moved to 12:00 PM to allow extended hands-on time for the Run Sheet lab.',
      'No action is required from registered attendees; your dashboard schedule reflects the updated slot.',
    ],
  },
];

export const INITIAL_CREDENTIALS: VerifiedCredential[] = [
  {
    id: 'ED-CERT-2026-1042',
    kind: 'Certificate',
    holderName: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    program: 'Campus Fellowship Program 2026',
    roleOrAward: 'Verified Completion · Star Fellow',
    issuedDate: 'Nov 22, 2026',
    status: 'Valid',
    issuer: 'Event Desk Operations Team',
  },
  {
    id: 'ED-OFFER-2026-0881',
    kind: 'Offer Letter',
    holderName: 'Neha Sharma',
    email: 'neha.sharma@example.com',
    program: 'Event Desk Coordinator Internship',
    roleOrAward: 'Operations Coordinator Fellow',
    issuedDate: 'Oct 08, 2026',
    status: 'Valid',
    issuer: 'Event Desk Operations Team',
  },
  {
    id: 'ED-CERT-2026-1109',
    kind: 'Certificate',
    holderName: 'Sana Kapoor',
    email: 'sana.kapoor@example.com',
    program: 'Live Desk Operations Bootcamp',
    roleOrAward: 'Verified Participation',
    issuedDate: 'Dec 30, 2026',
    status: 'Valid',
    issuer: 'Event Desk Operations Team',
  },
];

export const GALLERY_HIGHLIGHTS = [
  {
    id: 'g1',
    title: 'Campus Fellowship Cohort 2026',
    tag: 'Program',
    subtitle: 'Coordinator onboarding & live desk simulations',
    tone: 'from-brand-violet via-brand-primary to-brand-magenta',
  },
  {
    id: 'g2',
    title: 'Rapid Check-In Desk Launch',
    tag: 'Operations',
    subtitle: 'Multi-gate QR check-ins running smoothly on tablets',
    tone: 'from-brand-heading via-brand-violet to-brand-lavender',
  },
  {
    id: 'g3',
    title: 'Winner Showcase & Awards',
    tag: 'Hackathon',
    subtitle: 'Teams presenting live demos to judges & mentors',
    tone: 'from-brand-primary via-brand-lavender to-brand-magenta',
  },
  {
    id: 'g4',
    title: 'Hybrid Q&A Studio Session',
    tag: 'Online',
    subtitle: 'In-person hosts synced with virtual lobby guests',
    tone: 'from-brand-heading via-brand-primary to-emerald-600',
  },
  {
    id: 'g5',
    title: 'Volunteer Briefing Morning',
    tag: 'Team',
    subtitle: 'Run-sheet walkthrough before doors open',
    tone: 'from-brand-violet via-brand-magenta to-pink-400',
  },
  {
    id: 'g6',
    title: 'Credential Issue & Verification',
    tag: 'Certificates',
    subtitle: 'Instant digital offer letters & verifiable badges',
    tone: 'from-brand-primary via-brand-violet to-brand-heading',
  },
];

export const PARTNER_GROUPS = [
  {
    category: 'Academic & Campus Communities',
    items: [
      { name: 'Partner Engineering Colleges', note: 'Hosting fests & hackathons' },
      { name: 'Student Developer Clubs', note: 'Running workshops & meetups' },
      { name: 'University Innovation Cells', note: 'Coordinating fellowship cohorts' },
    ],
  },
  {
    category: 'Community & Ecosystem Support',
    items: [
      { name: 'Open Builder Collectives', note: 'Mentorship & judging panels' },
      { name: 'Regional Tech Chapters', note: 'Hybrid event co-hosts' },
      { name: 'Career & Alumni Networks', note: 'Credential verification adopters' },
    ],
  },
];
