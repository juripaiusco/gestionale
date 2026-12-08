// Voci di menu del gestionale: una per modulo con lista di tabella.
// Aggiungere qui i nuovi moduli (preventivi, scadenze, fatturazione, ...).
export const NAV_LINKS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: 'dashboard' },
    { id: 'clienti', label: 'Clienti', icon: 'contacts', route: 'clienti' },
    { id: 'contenitori', label: 'Contenitori', icon: 'bookmark', route: 'contenitori' },
    { id: 'ore', label: 'Ore', icon: 'clock', route: 'ore' },
    { id: 'preventivi', label: 'Preventivi', icon: 'pencil', route: 'preventivi' },
    { id: 'fatture', label: 'Fatture', icon: 'send', route: 'fatture' },
    { id: 'spese', label: 'Spese', icon: 'listBullet', route: 'spese' },
    { id: 'scadenze', label: 'Scadenze', icon: 'calendar', route: 'scadenze' },
    { id: 'servizi', label: 'Servizi', icon: 'listNumbered', route: 'servizi' },
];
