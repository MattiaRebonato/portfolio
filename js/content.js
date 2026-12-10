export const showProjects = true;

export const projects = [
  {
    id: 'shiftpay',
    title: 'shiftpayTitle',
    description: 'shiftpayDesc',
    detail: 'shiftpayDetail',
    alt: 'shiftpayAlt',
    image: './assets/taskflow.svg',
    tags: ['flutter', 'sqlite'],
    github: 'https://github.com/MattiaRebonato/TrackerOreLavoro',
    demo: '#',
  },
  {
    id: 'texsync',
    title: 'texsyncTitle',
    description: 'texsyncDesc',
    detail: 'texsyncDetail',
    alt: 'texsyncAlt',
    image: './assets/signal.svg',
    tags: ['nodejs', 'yjs'],
    github: 'https://github.com/MattiaRebonato/TeXSync',
    demo: '#',
  },
];

export const skills = [
  { id: 'java', icon: 'java', body: 'javaBody', programmingLanguage: true },
  { id: 'c', glyph: 'C', body: 'cBody', programmingLanguage: true },
  { id: 'english', icon: 'globe', body: 'englishBody' },
  { id: 'itEssentials', icon: 'layers', body: 'itEssentialsBody' },
];

// TODO: sostituisci la stringa vuota con './assets/profile.jpg' per usare una foto.
export const profilePhoto = '';

// TODO: inserisci il tuo CV in PDF in assets/ (es. './assets/Mattia-Rebonato-CV.pdf') per attivare il download.
export const cvUrl = '#';

// TODO: aggiungi il profilo LinkedIn pubblico al posto di "#".
export const socials = {
  github: 'https://github.com/MattiaRebonato/',
  linkedin: '#',
  instagram: 'https://www.instagram.com/mattia.rebo',
};
