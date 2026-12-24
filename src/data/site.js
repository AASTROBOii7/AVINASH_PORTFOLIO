// Everything you are likely to edit lives here.

export const contact = {
  email: 'officialavinashgalam@gmail.com',
  github: 'https://github.com/AASTROBOii7',
  linkedin: 'https://www.linkedin.com/in/galam-sreevenkata-avinash-967431323',
}

export const name = ['Galam', 'Sreevenkata', 'Avinash']

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

export const focus = [
  {
    title: 'Electronics and communication',
    text: 'Signals, channels and the hardware underneath. This is my main focus.',
  },
  {
    title: 'Python systems',
    text: 'Simulation and plotting with NumPy and Matplotlib, and scripts that make theory testable.',
  },
  {
    title: 'Networking',
    text: 'TCP sockets, client and server programs, and catching errors on noisy channels.',
  },
  {
    title: 'Full-stack and mobile',
    text: 'Polished React apps, packaged for Android with Capacitor.',
  },
]

// Add a `note` to either entry to show a line about your branch, dates or coursework.
export const education = [
  {
    degree: 'B.Tech',
    school: 'Indian Institute of Information Technology Kota',
    short: 'IIIT Kota',
  },
  {
    degree: 'Diploma',
    school: 'Indian Institute of Technology Madras',
    short: 'IIT Madras',
  },
]

// Current organizations first, then by most recent end date; ties go to the later start. Newest role first.
// Leave out `end` while a role is ongoing: its length and the total then keep counting by themselves.
export const experience = [
  {
    org: 'TechKnow | Technical Council, IIIT Kota',
    type: 'Student Council',
    roles: [
      { title: 'Marketing And Public Relations Manager', start: '2026-08' },
      { title: 'Senior Executive Treasurer', start: '2025-08', end: '2026-08' },
    ],
  },
  {
    org: 'ODYSSEY : Literary club IIIT kota',
    type: 'Club',
    roles: [
      { title: 'Lead', start: '2026-08' },
      { title: 'Senior Executive', start: '2025-07', end: '2026-08' },
      { title: 'Junior Executive', start: '2024-09', end: '2025-07' },
    ],
  },
  {
    org: 'Neon Cinematics',
    type: 'Club',
    roles: [
      { title: 'Cinematographer', start: '2026-08' },
      { title: 'Senior Executive', start: '2025-07', end: '2026-08' },
      { title: 'Junior Executive', start: '2024-09', end: '2025-07' },
    ],
  },
  {
    org: 'Bharat Space Education Research Centre',
    type: 'Internship',
    roles: [
      { title: 'Autumn Intern', start: '2026-10', end: '2026-11', status: 'Completed' },
    ],
  },
  {
    org: 'India Space Week',
    type: 'Internship',
    roles: [
      { title: 'Summer Intern', start: '2026-06', end: '2026-08', status: 'Completed' },
    ],
  },
]
