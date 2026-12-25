// Leagues shown on the map. `color` is the pin colour; keep them readable on the pale ice basemap.
export const LEAGUES = [
  { id: 'nhl', short: 'NHL', name: 'National Hockey League', region: 'North America', founded: 1917, color: '#121417', blurb: '32 clubs, one Cup, and the only league here with live standings, straight from the NHL.' },
  { id: 'pwhl', short: 'PWHL', name: 'Professional Women\u2019s Hockey League', region: 'North America', founded: 2023, color: '#8a3ffc', blurb: 'The women\u2019s pro league that finally stuck. First puck dropped on January 1, 2024, in Toronto.' },
  { id: 'khl', short: 'KHL', name: 'Kontinental Hockey League', region: 'Eurasia', founded: 2008, color: '#1f4e9e', blurb: 'Minsk and Khabarovsk are seven hours apart. Its trophy is the Gagarin Cup.' },
  { id: 'shl', short: 'SHL', name: 'Swedish Hockey League', region: 'Europe', founded: 1975, color: '#0a7cc1', blurb: 'Small towns, packed barns. Skellefte\u00e5, Lule\u00e5 and Leksand punch far above their population.' },
  { id: 'liiga', short: 'Liiga', name: 'Liiga', region: 'Europe', founded: 1975, color: '#0f9d58', blurb: 'Finland\u2019s top flight. Tampere alone has two clubs and a rivalry older than most NHL teams.' },
  { id: 'nl', short: 'NL', name: 'National League (Switzerland)', region: 'Europe', founded: null, color: '#d2232a', blurb: 'Some of the biggest crowds in European hockey, and a standing terrace in Bern that sways all night.' },
  { id: 'del', short: 'DEL', name: 'Deutsche Eishockey Liga', region: 'Europe', founded: 1994, color: '#e07a00', blurb: 'Big crowds in Cologne, Berlin and Mannheim, with fan sections that sing all game.' },
  { id: 'elh', short: 'ELH', name: 'Czech Extraliga', region: 'Europe', founded: 1993, color: '#b5179e', blurb: 'The league that keeps producing NHL stars, from Pardubice to Ostrava.' },
  { id: 'icehl', short: 'ICEHL', name: 'ICE Hockey League', region: 'Europe', founded: null, color: '#c9184a', blurb: 'Austria-based and cross-border, with clubs from Italy, Hungary and Slovenia.' },
  { id: 'eihl', short: 'EIHL', name: 'Elite Ice Hockey League', region: 'Europe', founded: 2003, color: '#2b9348', blurb: 'Hockey in the UK, where Belfast, Cardiff and Sheffield fill arenas every weekend.' },
  { id: 'magnus', short: 'Magnus', name: 'Ligue Magnus', region: 'Europe', founded: null, color: '#3a86ff', blurb: 'France\u2019s top league, running from the Alps to the Atlantic.' },
  { id: 'denmark', short: 'Metal Ligaen', name: 'Metal Ligaen', region: 'Europe', founded: null, color: '#ef476f', blurb: 'Denmark\u2019s league, small but proud of the NHL players it sends over.' },
  { id: 'norway', short: 'EHL', name: 'EliteHockey Ligaen', region: 'Europe', founded: null, color: '#7b2cbf', blurb: 'Norway\u2019s top tier. Storhamar and V\u00e5lerenga are the old powers.' },
  { id: 'slovakia', short: 'SVK', name: 'Slovak Extraliga', region: 'Europe', founded: 1993, color: '#005f73', blurb: 'Slovakia\u2019s top league, from Bratislava in the west to Ko\u0161ice in the east.' },
  { id: 'poland', short: 'PHL', name: 'Polska Hokej Liga', region: 'Europe', founded: null, color: '#9b2226', blurb: 'Silesia is Poland\u2019s hockey heartland: Katowice, Tychy, Jastrz\u0119bie.' },
  { id: 'alih', short: 'Asia League', name: 'Asia League Ice Hockey', region: 'Asia', founded: 2003, color: '#bb3e03', blurb: 'Japan and South Korea share a league, with long bus rides and loyal crowds.' },
  { id: 'aihl', short: 'AIHL', name: 'Australian Ice Hockey League', region: 'Oceania', founded: 2000, color: '#ca6702', blurb: 'Hockey in the southern winter, June to August.' },
];

export const LEAGUE_BY_ID = Object.fromEntries(LEAGUES.map((l) => [l.id, l]));
