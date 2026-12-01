// Hand-drawn 24x24 pictograms (stroke = currentColor, 2px, round joins). Drawn for this project.
export const ICONS = {
  // pain qualities
  sharp: '<path d="M12 2.5l1.8 7.7 7.7 1.8-7.7 1.8L12 21.5l-1.8-7.7L2.5 12l7.7-1.8z"/>',
  burning: '<path d="M12 2.5c1.2 3.4 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.4 2.6-6 .5 1.8 1.5 3 2.9 3.2.3-2.6-.8-5 0-7.7z"/>',
  throbbing: '<path d="M2 12h4l2.2-5.5 4.2 11 2.4-5.5H22"/>',
  pressure: '<path d="M12 2.5v6.5M8.8 6l3.2 3.2L15.2 6M12 21.5V15M8.8 18l3.2-3.2 3.2 3.2M3.5 12h17"/>',
  cramping: '<path d="M4 13c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5-3.4 5.5-6.4 5.5S9 17 9 14.5s1.8-3.5 3.5-3.5 2.6 1 2.6 2.2"/>',
  aching: '<path d="M2.5 14.5c2.4-3.5 4.6-3.5 7 0s4.6 3.5 7 0c1.4-2 2.8-2.8 5-2.5"/><path d="M6 8.5h12" opacity=".55"/>',
  numb: '<circle cx="6" cy="6" r="1.2"/><circle cx="12" cy="6" r="1.2"/><circle cx="18" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="6" cy="18" r="1.2"/><circle cx="12" cy="18" r="1.2"/><circle cx="18" cy="18" r="1.2"/>',
  // symptoms
  fever: '<path d="M10 4a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 9v7.5"/><path d="M17.5 5h3M17.5 8.5h2"/>',
  cough: '<circle cx="8.5" cy="12" r="5.5"/><path d="M6.5 13.5h4"/><path d="M16 9.5l4-2M16.5 12h4.5M16 14.5l4 2"/>',
  breath: '<path d="M12 3v8M12 11c-1.5 0-2.5-1-4-1-2.5 0-4.5 4-4.5 8 0 2 1.2 3 2.6 3 2.4 0 3.9-2.2 3.9-5V11.5M12 11c1.5 0 2.5-1 4-1 2.5 0 4.5 4 4.5 8 0 2-1.2 3-2.6 3-2.4 0-3.9-2.2-3.9-5V11.5"/>',
  nausea: '<circle cx="12" cy="12" r="9"/><path d="M8.5 9.5h.01M15.5 9.5h.01"/><path d="M7.5 16c1.2-1.2 2.3-1.2 3.5 0s2.3 1.2 3.5 0 2-1.2 2.5-.6"/>',
  vomit: '<path d="M4 10c0-3.9 3.6-7 8-7s8 3.1 8 7"/><path d="M9 11.5h6"/><path d="M12 14v3M9 15.5l-1.2 3M15 15.5l1.2 3M12 20.5h.01"/>',
  diarrhea: '<path d="M7 3.5c1.6 2.4 3 4.2 3 5.8a3 3 0 0 1-6 0c0-1.6 1.4-3.4 3-5.8zM16.5 9.5c1.6 2.4 3 4.2 3 5.8a3 3 0 0 1-6 0c0-1.6 1.4-3.4 3-5.8zM8.5 15.5c1.2 1.8 2.3 3.2 2.3 4.4a2.3 2.3 0 0 1-4.6 0c0-1.2 1.1-2.6 2.3-4.4z"/>',
  dizzy: '<path d="M12 12.5a1 1 0 1 1 1-1 2.5 2.5 0 0 1-2.5 2.5A4 4 0 0 1 6.5 10 5.5 5.5 0 0 1 12 4.5a7 7 0 0 1 7 7 8.5 8.5 0 0 1-8.5 8.5"/>',
  bleeding: '<path d="M12 2.5c3 4.4 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10.5 9 6.9 12 2.5z"/><path d="M9.2 14.5a3 3 0 0 0 2.4 2.8"/>',
  rash: '<path d="M12 3.5c4.7 0 8.5 3.8 8.5 8.5s-3.8 8.5-8.5 8.5S3.5 16.7 3.5 12 7.3 3.5 12 3.5z" stroke-dasharray="2.5 2.5"/><circle cx="9" cy="10" r="1.1"/><circle cx="14.5" cy="9" r="1.1"/><circle cx="12" cy="14" r="1.1"/><circle cx="15.5" cy="15" r="1.1"/><circle cx="8.5" cy="15" r="1.1"/>',
  // facts
  pregnant: '<circle cx="11" cy="4.5" r="2"/><path d="M10 8h2.5c.9 2 .2 3.4 1.6 4.5 2 1.5 2.4 4.3.4 5.5H12v3.5M10 8l-.5 6 .5 7.5"/>',
  allergy: '<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.2 16.2l5.6-8.4"/><path d="M17 17l4 4M21 17l-4 4"/>',
  dailymeds: '<rect x="3.5" y="5" width="13" height="14" rx="2"/><path d="M3.5 9.5h13M7 3v3.5M13 3v3.5"/><circle cx="17.5" cy="16.5" r="3.5"/><path d="M15.2 18.8l4.6-4.6"/>',
  injury: '<rect x="2.5" y="8" width="19" height="8" rx="2.5" transform="rotate(-30 12 12)"/><path d="M10 10.5h.01M14 10.5h.01M10 13.5h.01M14 13.5h.01"/>',
  // interface
  speak: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  yes: '<path d="M4.5 12.5l5 5 10-11"/>',
  no: '<path d="M6 6l12 12M18 6L6 18"/>',
  unsure: '<path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.8"/><path d="M12 18h.01"/>',
  print: '<path d="M6.5 9V3.5h11V9"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M6.5 14h11v6.5h-11z"/>',
  clear: '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13"/>',
  ask: '<path d="M4 5.5h16v10H11l-4.5 3.5v-3.5H4z"/><path d="M10.2 9a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1M12 13.3h.01"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
};

export function icon(name, cls = 'ic') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
}
