// The site as a source tree: every page is a "file" in the editor shell.
// Role files come from roles.ts, so adding a role adds a file, a tab and a tree entry.
import { roles, rolePath, type Role } from '../data/roles';

export type FileExt = 'md' | 'cls' | 'py' | 'log' | 'yml' | 'sh';

export interface FileEntry {
  /** File name, e.g. "README.md". */
  name: string;
  /** Folder the file sits in, if any. */
  dir?: string;
  /** Path from the repository root, e.g. "experience/experience.log". */
  path: string;
  /** The page's URL. */
  href: string;
  ext: FileExt;
  /** Language name shown in the status bar. */
  lang: string;
  /** What the page is, in plain words. */
  label: string;
}

const LANG: Record<FileExt, string> = {
  md: 'Markdown',
  cls: 'Apex',
  py: 'Python',
  log: 'Log',
  yml: 'YAML',
  sh: 'Shell',
};

function file(name: string, label: string, href: string, dir?: string): FileEntry {
  const ext = name.slice(name.lastIndexOf('.') + 1) as FileExt;
  return { name, dir, path: dir ? `${dir}/${name}` : name, href, ext, lang: LANG[ext] ?? 'Text', label };
}

export const readme = file('README.md', 'Home', '/');
export const history = file('experience.log', 'Experience', '/experience/', 'experience');
export const skills = file('skills.yml', 'Skills', '/skills/');
export const about = file('about.md', 'About', '/about/');
export const contact = file('contact.sh', 'Contact', '/contact/');
/** Not in the tree: the 404 page opens as its own tab. */
export const notFound = file('404.log', 'Page not found', '/404');

export const fileForRole = (role: Role): FileEntry => file(role.file, `${role.title}, ${role.employer}`, rolePath(role), 'experience');
export const roleFiles: FileEntry[] = roles.map(fileForRole);

/** Tabs that are always open. A role page (or the 404) adds itself as a preview tab. */
export const pinned: FileEntry[] = [readme, history, skills, about, contact];

/** Every real page, in tree order. */
export const allFiles: FileEntry[] = [readme, history, ...roleFiles, skills, about, contact];

export const fileForHref = (href: string): FileEntry | undefined => allFiles.find((f) => f.href === href);
