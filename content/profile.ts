// Everything the site says lives here. The 3D office and the plain page both read this file.
// Anything marked `sample: true` is stand-in text and shows a "Sample text" tag until it is replaced.

export const profile = {
  name: "Nguyen Ha Linh",
  role: "HR Business Partner",
  location: "Vietnam",
  timeZone: "Asia/Ho_Chi_Minh",
  headline: "I start from the business problem and measure the outcome.",
  about: [
    "HR Business Partner with 6+ years in HR, built on tech and non-tech talent acquisition across headhunting and product companies.",
    "My focus now is performance management, competency frameworks and organization development for AI-era work.",
  ],
  education: [{ school: "Da Nang University of Economics", degree: "Bachelor's degree, Management Information Systems", years: "2016 – 2020" }],
  languages: "Vietnamese (native), English (professional working proficiency)",
  sample: false,
};

export type ScopeId = "partnering" | "talent" | "culture" | "team";
export type Scope = { id: ScopeId; title: string; short: string; place: string; blurb: string; items: string[] };

export const scopes: Scope[] = [
  {
    id: "partnering",
    title: "Business partnering",
    short: "Partnering",
    place: "The meeting table",
    blurb: "Giving leaders a clear people view, so they can set priorities as AI changes hiring.",
    items: ["Advising departments", "Recruitment reporting for leaders", "Surveying the Board of Management before its retreat", "Job descriptions rewritten for applied AI"],
  },
  {
    id: "talent",
    title: "Talent & performance",
    short: "Talent",
    place: "The talent board",
    blurb: "From finding people to helping them grow, with one performance cycle and a shared view of what good looks like.",
    items: ["End-to-end performance cycle redesign", "Competency framework for applied AI", "Training plan for 2027", "Tech and non-tech hiring"],
  },
  {
    id: "culture",
    title: "Engagement & culture",
    short: "Culture",
    place: "The lounge",
    blurb: "Listening, sharing what works, and helping people learn from each other.",
    items: ["Testing engagement tools with developers", "AI agent sharing sessions for the HR team", "Employer branding and community", "Training interns and collaborators"],
  },
  {
    id: "team",
    title: "HR data & governance",
    short: "HR data",
    place: "The wall screen",
    blurb: "Keeping people data safe, and using it to make better decisions.",
    items: ["Data Protection Officer for HR records", "ISO owner for the HR department", "IT salary benchmark", "Applicant tracking on Lark"],
  },
];

export type Job = {
  id: string;
  company: string;
  role: string;
  years: string;
  blurb: string;
  highlights: string[];
  /** the badge's colour band */
  color: string;
  sample?: boolean;
};

export const jobs: Job[] = [
  {
    id: "s3", company: "S3 Corp", role: "TA Business Partner, then HR Business Partner", years: "Apr 2025 – now", color: "#0b7a63",
    blurb: "Moved from hiring into business partnering, performance and organization development.",
    highlights: [
      "Redesigned the end-to-end performance cycle to run on the company's workforce system.",
      "Rewrote the competency framework and job descriptions for applied AI.",
      "Built an IT salary benchmark and started an applicant tracking system on Lark.",
      "Onboarded 5 employees and 5 interns in 2026.",
      "DPO for HR records and ISO owner for the HR department.",
    ],
  },
  {
    id: "persolkelly", company: "PERSOLKELLY", role: "Technical Recruitment Consultant", years: "Sep 2023 – Dec 2024", color: "#23407a",
    blurb: "360-degree executive search for hard-to-fill technology and leadership roles.",
    highlights: [
      "Placed a Product Director, DevSecOps Manager, Marketing Manager, IT Manager and several team leads.",
      "Led business development for the IT desk, from first call to contract.",
      "Served clients including NAB Innovation Centre Vietnam, HCLTech, Naver, BE Group, Cho Tot, CoverGo and Ajinomoto.",
    ],
  },
  {
    id: "vtc", company: "VTC Academy", role: "Senior Talent Acquisition Specialist", years: "Feb 2022 – Aug 2023", color: "#a8742a",
    blurb: "Staffed new branches in Da Nang and Can Tho, and two new business units.",
    highlights: ["Over 110% of annual KPI in 2022 and 2023.", "Hired 30 people in the first stage, then 15 to 20 in each later stage.", "Ran employer branding, built the Facebook community, and trained interns and collaborators."],
  },
  {
    id: "aia", company: "AIA Exchange", role: "Talent Acquisition Executive", years: "Oct 2020 – Jan 2022", color: "#9c3f4f",
    blurb: "End-to-end recruitment, from agreeing what a role needs to filling it.",
    highlights: ["Consulted stakeholders on requirements and sourcing.", "Tracked hiring metrics and managed the candidate database.", "Supported university branding."],
  },
  {
    id: "fpt", company: "FPT Software", role: "Talent Sourcer", years: "Nov 2019 – Jun 2020", color: "#54467f",
    blurb: "Built a ready supply of candidates for technical hiring.",
    highlights: ["Built a database of over 350 talents for future hiring.", "Sourced, screened and interviewed candidates.", "Researched sourcing tools and coordinated events."],
  },
];

// Links without an href are left out everywhere.
export const links: { label: string; value: string; href: string }[] = [
  { label: "Email", value: "halinhngoo@gmail.com", href: "mailto:halinhngoo@gmail.com" },
  { label: "LinkedIn", value: "linkedin.com/in/linh-nguyen-063962198", href: "https://www.linkedin.com/in/linh-nguyen-063962198" },
];
export const liveLinks = links.filter((l) => l.href);

/** the clocks on the wall */
export const clocks = [
  { city: "HO CHI MINH", timeZone: "Asia/Ho_Chi_Minh" },
  { city: "SINGAPORE", timeZone: "Asia/Singapore" },
  { city: "LONDON", timeZone: "Europe/London" },
  { city: "NEW YORK", timeZone: "America/New_York" },
];

/** the jar in the lounge: questions for a good one-to-one */
export const questions = [
  "What gave you energy this week?",
  "What is one thing I could stop doing that would help you?",
  "Which part of your work would you like more of?",
  "What are you learning right now?",
  "What have we not talked about that we should?",
  "Who on the team deserves a thank-you, and why?",
  "What would make next month easier than this one?",
  "Where do you want to be trusted more?",
  "What feedback have you been holding back?",
  "What does a good day at work look like for you?",
];
