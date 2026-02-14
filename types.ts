
export interface PersonalInfo {
  fullName: string;
  phone: string;
  email: string;
  linkedin?: string;
  location: string;
  professionalTitle: string;
  summary: string;
  photo?: string;
}

export interface WorkExperience {
  id: string;
  jobTitle: string;
  companyName: string;
  location: string;
  startDate: string;
  endDate: string;
  responsibilities: string;
  achievements?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationYear: string;
}

export interface Certification {
  id: string;
  name: string;
  issuingOrganization: string;
  year: string;
}

export interface Skills {
  technical: string[];
  soft: string[];
  languages: string[];
}

export interface ATSAnalysis {
  score: number;
  keywords: string[];
  feedback: string;
}

export interface CVData {
  personal: PersonalInfo;
  experience: WorkExperience[];
  education: Education[];
  certifications: Certification[];
  skills: Skills;
  atsAnalysis?: ATSAnalysis;
}

export enum LayoutType {
  MODERN_CORPORATE = 'MODERN_CORPORATE',
  EXECUTIVE_MINIMAL = 'EXECUTIVE_MINIMAL',
  TECH_FOCUS = 'TECH_FOCUS',
  ACADEMIC_FORMAL = 'ACADEMIC_FORMAL',
  CREATIVE_BOLD = 'CREATIVE_BOLD',
  ATS_STANDARD = 'ATS_STANDARD',
  DIRECTOR_TIMELINE = 'DIRECTOR_TIMELINE',
  STARTUP_MODERN = 'STARTUP_MODERN',
  MINIMALIST_SWISS = 'MINIMALIST_SWISS',
  ELEGANT_SERIF = 'ELEGANT_SERIF'
}
