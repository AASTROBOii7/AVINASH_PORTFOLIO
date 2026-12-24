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

export const education = [
  {
    degree: 'B.Tech',
    field: 'Electronics and Communication Engineering',
    school: 'Indian Institute of Information Technology Kota',
    short: 'IIIT Kota',
    years: '2024 – 2028',
  },
  {
    degree: 'Diploma',
    field: 'Data Science Engineering',
    school: 'Indian Institute of Technology Madras',
    short: 'IIT Madras',
    years: '2025 – 2027',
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
