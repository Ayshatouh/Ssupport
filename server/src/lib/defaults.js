export const FOOTER_CREDIT = 'Courtesy of Hon. Ahmad Muazu (Kawu Rossi) By GAPOPA CLASS 1985.';

export const DEFAULT_SETTINGS = {
  candidateName: 'Malam Ibrahim Shekarau',
  traditionalTitle: 'Sardauan Kano',
  electionYear: '2027',
  party: 'All Progressives Congress (APC)',
  partyShort: 'APC',
  siteTitle: 'Malam Ibrahim Shekarau | Senatorial Candidate, Kano Central 2027',
  siteDescription:
    'Supporters’ website for Malam Ibrahim Shekarau, Senatorial Candidate for Kano Central Senatorial District, 2027. All Progressives Congress (APC).',
  portraitUrl: '/uploads/seed/portrait-placeholder.svg',
  portraitAlt: 'Placeholder for the official photograph of Malam Ibrahim Shekarau',
  logoUrl: '',
  commentsSectionVisible: true,
  supportersCountVisible: false,
  supportersCount: 0,
  supportersCountManual: false,
  footerCredit: FOOTER_CREDIT,
};

export const DEFAULT_CAMPAIGN_POINTS = [
  'Malam Ibrahim Shekarau for Senate',
  'Kano Central Senatorial District',
  'All Progressives Congress (APC)',
  'Sardaunan Kano',
  'The 2027 contest',
  'Leadership and public service',
  'Community engagement across the district',
  'Youth and women participation',
  'Register on TSASports for upcoming activities',
  'A new chapter for Kano Central',
];

export const DEFAULT_INFO_BLOCKS = DEFAULT_CAMPAIGN_POINTS.map((heading) => ({
  heading,
  description: heading,
  isPlaceholder: false,
}));

export const DEFAULT_SLIDES = [
  {
    title: 'Town hall gathering',
    caption: 'Placeholder image — a community town hall in Kano ahead of the 2027 contest.',
    imageUrl: '/uploads/seed/town-hall.webp',
    imageAlt: 'Audience seated at a community town hall in Kano',
    sortOrder: 1,
    isActive: true,
  },
  {
    title: 'Kano Central at sunrise',
    caption: 'Placeholder image — the historic city gate that represents Kano Central.',
    imageUrl: '/uploads/seed/kano-gate.webp',
    imageAlt: 'Historic Kano city gate at sunrise with green and cream banners',
    sortOrder: 2,
    isActive: true,
  },
  {
    title: 'An evening gathering',
    caption: 'Placeholder image — a community gathering at dusk, a symbol of shared purpose.',
    imageUrl: '/uploads/seed/evening-gathering.webp',
    imageAlt: 'Crowd seen from behind at an evening community gathering',
    sortOrder: 3,
    isActive: true,
  },
  {
    title: 'Volunteers in action',
    caption: 'Placeholder image — volunteers preparing materials for community engagement.',
    imageUrl: '/uploads/seed/volunteers.webp',
    imageAlt: 'Volunteers in green caps sorting campaign flyers',
    sortOrder: 4,
    isActive: true,
  },
  {
    title: 'Women in community',
    caption: 'Placeholder image — women attending a community meeting in Kano.',
    imageUrl: '/uploads/seed/women-meeting.webp',
    imageAlt: 'Women in colourful hijabs at a community meeting',
    sortOrder: 5,
    isActive: true,
  },
];
