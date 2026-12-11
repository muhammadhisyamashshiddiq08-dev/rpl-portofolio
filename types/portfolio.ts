export type Skill = { id: string; name: string; category: string; level: number; icon?: string };
export type Project = { id: string; title: string; description: string; category: string; tech: string[]; image: string; demo: string; github: string; isDemo?: boolean };
export type Certificate = { id: string; title: string; issuer: string; date: string; description: string; image: string; category: string; verify: string };
export type Experience = { id: string; period: string; title: string; organization: string; description: string; category: string };
export type Portfolio = {
 name: string; nickname: string; role: string; headline: string; bio: string; location: string;
 school: string; major: string; className: string; email: string; whatsapp: string;
 instagram: string; facebook?: string; github: string; linkedin: string; avatar: string; logo?: string;
 cv: string; birthplace?: string; birthdate?: string; address?: string; hobbies?: string; interests?: string;
 careerGoal?: string; heroBackground?: string; skills: Skill[]; projects: Project[];
 certificates: Certificate[]; experiences?: Experience[];
};
