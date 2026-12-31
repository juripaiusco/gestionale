// Voci di menu del gestionale: una per modulo con lista di tabella, divise in gruppi (lavoro, denaro).
// Aggiungere qui i nuovi moduli, nel gruppo giusto.
export const NAV_GROUPS = [
    { label: 'Panoramica', links: [
        { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: 'dashboard' },
    ] },
    { label: 'Lavoro', links: [
        { id: 'clienti', label: 'Clienti', icon: 'contacts', route: 'clienti' },
        { id: 'contenitori', label: 'Contenitori', icon: 'bookmark', route: 'contenitori' },
        { id: 'ore', label: 'Ore', icon: 'clock', route: 'ore' },
        { id: 'preventivi', label: 'Preventivi', icon: 'pencil', route: 'preventivi' },
    ] },
    { label: 'Denaro e rinnovi', links: [
        { id: 'fatture', label: 'Fatture', icon: 'send', route: 'fatture' },
        { id: 'spese', label: 'Spese', icon: 'listBullet', route: 'spese' },
        { id: 'scadenze', label: 'Scadenze', icon: 'calendar', route: 'scadenze' },
        { id: 'servizi', label: 'Servizi', icon: 'listNumbered', route: 'servizi' },
    ] },
];

export const NAV_LINKS = NAV_GROUPS.flatMap((g) => g.links);
