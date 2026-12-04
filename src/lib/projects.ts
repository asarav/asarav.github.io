import data from '../../public/projects.json';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  order: number;
  title: string;
  year: string;
  summary: string;
  stack: string[];
  url: string;
  links: ProjectLink[];
}

// public/projects.json is the one machine-readable index of the projects, so the
// page's JSON-LD and the llms project count are read from it rather than being
// typed a second time next to the write-ups.
const record = data as unknown as { count: number; projects: Project[] };

export function projectList(): Project[] {
  return record.projects;
}

export function projectCount(): number {
  return record.count;
}
