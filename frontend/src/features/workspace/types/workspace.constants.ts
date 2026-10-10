import type { Language } from './workspace.types';

export const SUPPORTED_LANGUAGES: Language[] = [
  { id: 'JAVA',       label: 'Java',       monacoLanguage: 'java' },
  { id: 'PYTHON',     label: 'Python',     monacoLanguage: 'python' },
  { id: 'C',          label: 'C',          monacoLanguage: 'c' },
  { id: 'CPP',        label: 'C++',        monacoLanguage: 'cpp' },
  { id: 'JAVASCRIPT', label: 'JavaScript', monacoLanguage: 'javascript' },
];
