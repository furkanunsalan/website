export type CvContact = {
  address: string;
  phone: string;
  email: string;
  github: string;
  web: string;
  linkedin: string;
};

export type CvCert = { name: string; date: string };
export type CvLanguage = { name: string; level: string };
export type CvEducation = {
  degree: string;
  dates: string;
  line: string;
  bullets: string[];
};
export type CvProject = {
  name: string;
  url: string;
  description: string;
  techStack: string;
  inShort: boolean;
};
export type CvEntry = {
  org: string;
  role: string;
  dates: string;
  bullets: string[];
  inShort: boolean;
};

export type CvModel = {
  variant: "short" | "full";
  header: { name: string; role: string };
  contact: CvContact;
  summary: string;
  skills: string[];
  certifications: CvCert[];
  languages: CvLanguage[];
  education: CvEducation[];
  projects: CvProject[];
  professional: CvEntry[];
  volunteering: CvEntry[];
};
