// The stick timeline. Categories: game (how hockey is played), leagues, fans, firsts.
// `place` links an event to a pin on the map's Stories layer.
export const CATEGORIES = [
  { id: 'game', label: 'The game' },
  { id: 'leagues', label: 'Leagues' },
  { id: 'fans', label: 'Fan culture' },
  { id: 'firsts', label: 'Firsts' },
];

export const EVENTS = [
  {
    year: 1875, date: 'March 3, 1875', cat: 'game', place: 'victoria-rink',
    title: 'The first indoor game',
    body: 'James Creighton organises a game at the Victoria Skating Rink in Montr\u00e9al. They use a flat wooden block instead of a ball so it won\u2019t fly into the crowd. The puck is born out of crowd safety.',
  },
  {
    year: 1877, cat: 'game',
    title: 'Rules get written down',
    body: 'McGill University students publish a set of rules, adapted from field hockey and rugby. Forward passing is still banned.',
  },
  {
    year: 1893, cat: 'firsts', place: 'montreal',
    title: 'Lord Stanley\u2019s bowl',
    body: 'Canada\u2019s Governor General, Lord Stanley of Preston, buys a silver bowl for about ten guineas as a prize for the best amateur club. Montreal HC, the hockey club of the Montreal AAA, are the first holders.',
  },
  {
    year: 1908, date: 'May 15, 1908', cat: 'leagues', place: 'iihf',
    title: 'The IIHF is founded in Paris',
    body: 'France, Belgium, Britain, Switzerland and Bohemia form the Ligue Internationale de Hockey sur Glace. Today the federation sits in Zurich and counts more than 80 members.',
  },
  {
    year: 1917, date: 'November 26, 1917', cat: 'leagues', place: 'montreal',
    title: 'The NHL is formed',
    body: 'Club owners meet in Montr\u00e9al and start a new league mostly to get rid of one difficult owner. Four teams play the first season.',
  },
  {
    year: 1920, cat: 'firsts',
    title: 'Olympic debut in summer',
    body: 'Ice hockey is played at the Antwerp Summer Games. The Winnipeg Falcons, representing Canada, win gold. Four years later it moves to the first Winter Games in Chamonix.',
  },
  {
    year: 1936, cat: 'firsts', place: 'garmisch',
    title: 'Great Britain wins Olympic gold',
    body: 'At Garmisch-Partenkirchen, a British team mostly raised in Canada ends Canada\u2019s Olympic winning streak and takes gold.',
  },
  {
    year: 1942, cat: 'leagues',
    title: 'The Original Six',
    body: 'The Brooklyn Americans fold and the NHL settles at six clubs: Boston, Chicago, Detroit, Montr\u00e9al, New York and Toronto. It stays that way for 25 seasons.',
  },
  {
    year: 1952, cat: 'fans', place: 'detroit',
    title: 'An octopus hits the ice',
    body: 'Two brothers who run a fish shop throw an octopus onto the Detroit ice during the playoffs. Eight arms for the eight wins it then took to lift the Cup. Red Wings fans still do it.',
  },
  {
    year: 1955, date: 'March 17, 1955', cat: 'fans', place: 'montreal',
    title: 'The Richard Riot',
    body: 'Maurice Richard is suspended for the rest of the season. Montr\u00e9al fans riot in the streets outside the Forum, a moment many historians tie to Qu\u00e9bec\u2019s growing sense of identity.',
  },
  {
    year: 1958, date: 'January 18, 1958', cat: 'firsts', place: 'montreal',
    title: 'Willie O\u2019Ree breaks the colour barrier',
    body: 'O\u2019Ree, blind in one eye after a puck to the face, plays for Boston in Montr\u00e9al and becomes the first Black player in the NHL.',
  },
  {
    year: 1967, cat: 'leagues',
    title: 'Expansion doubles the league',
    body: 'Six new clubs arrive at once, including Philadelphia, Pittsburgh and Los Angeles. Hockey starts to look like a continental sport.',
  },
  {
    year: 1972, date: 'September 28, 1972', cat: 'game', place: 'moscow',
    title: 'The Summit Series',
    body: 'Canada\u2019s NHL stars against the Soviet Union, eight games across two countries. Paul Henderson scores with 34 seconds left in Moscow to win it. Canadian schools stopped class to watch.',
  },
  {
    year: 1974, date: 'May 19, 1974', cat: 'fans', place: 'philadelphia',
    title: 'Kate Smith, live',
    body: 'The Flyers\u2019 lucky charm sings \u201cGod Bless America\u201d in person before Game 6 of the Final. Philadelphia wins the Cup that night, and anthem rituals become part of the game-night script.',
  },
  {
    year: 1980, date: 'February 22, 1980', cat: 'game', place: 'lake-placid',
    title: 'The Miracle on Ice',
    body: 'A team of US college players beats the Soviet Union 4\u20133 at the Lake Placid Olympics, then wins gold two days later against Finland.',
  },
  {
    year: 1988, date: 'August 9, 1988', cat: 'leagues', place: 'edmonton',
    title: 'Gretzky is traded',
    body: 'Edmonton sends Wayne Gretzky to Los Angeles. Hockey in California, then the rest of the US Sun Belt, takes off from here.',
  },
  {
    year: 1995, cat: 'fans', place: 'florida',
    title: 'The rat trick',
    body: 'A Florida Panthers player kills a rat in the dressing room with his stick, then scores twice. Fans start throwing plastic rats on the ice after goals.',
  },
  {
    year: 1998, cat: 'firsts', place: 'nagano',
    title: 'Nagano opens the doors',
    body: 'NHL players go to the Olympics for the first time, and women\u2019s hockey makes its Olympic debut. Czechia wins the men\u2019s gold, the USA the women\u2019s.',
  },
  {
    year: 2005, cat: 'leagues',
    title: 'A season that never happened',
    body: 'The lockout wipes out the whole 2004\u201305 NHL season. It\u2019s the first year since 1919 without a Stanley Cup champion.',
  },
  {
    year: 2008, cat: 'leagues', place: 'moscow',
    title: 'The KHL starts',
    body: 'The Russian Superleague becomes the Kontinental Hockey League, with clubs from Russia and neighbouring countries.',
  },
  {
    year: 2023, cat: 'firsts', place: 'vegas',
    title: 'Vegas wins in year six',
    body: 'Expansion clubs used to take decades. The Golden Knights win the Cup in their sixth season.',
  },
  {
    year: 2024, date: 'January 1, 2024', cat: 'leagues', place: 'toronto',
    title: 'The PWHL drops the puck',
    body: 'A new women\u2019s pro league opens in Toronto. It sells out NHL arenas within weeks and adds Seattle and Vancouver for 2025\u201326.',
  },
  {
    year: 2026, cat: 'leagues', place: 'raleigh',
    title: 'Carolina, again',
    body: 'The Hurricanes beat Vegas in six games for their second Stanley Cup, twenty years after the first.',
  },
];

// Places that tell a story, shown as a layer on the map.
export const STORY_PLACES = [
  { id: 'victoria-rink', name: 'Victoria Skating Rink (site)', city: 'Montr\u00e9al', lat: 45.4985, lng: -73.5752, text: 'Where the first organised indoor game was played in 1875.' },
  { id: 'montreal', name: 'Montr\u00e9al', city: 'Montr\u00e9al', lat: 45.5089, lng: -73.5617, text: 'Birthplace of the indoor game, the NHL and 24 Stanley Cups.' },
  { id: 'hhof', name: 'Hockey Hall of Fame', city: 'Toronto', lat: 43.6472, lng: -79.3777, text: 'Home of the original Stanley Cup bowl and the retired barrel bands.' },
  { id: 'toronto', name: 'Toronto', city: 'Toronto', lat: 43.6532, lng: -79.3832, text: 'Where the PWHL played its first game on January 1, 2024.' },
  { id: 'iihf', name: 'IIHF House', city: 'Zurich', lat: 47.3769, lng: 8.5417, text: 'Today\u2019s home of the international federation founded in Paris in 1908.' },
  { id: 'detroit', name: 'Detroit', city: 'Detroit', lat: 42.3411, lng: -83.0553, text: 'Octopus throwing, since 1952.' },
  { id: 'moscow', name: 'Moscow', city: 'Moscow', lat: 55.7158, lng: 37.5537, text: 'Henderson\u2019s goal in 1972, and home of the KHL.' },
  { id: 'philadelphia', name: 'Philadelphia', city: 'Philadelphia', lat: 39.9012, lng: -75.172, text: 'The Broad Street Bullies and Kate Smith\u2019s anthem.' },
  { id: 'lake-placid', name: 'Lake Placid Olympic Center', city: 'Lake Placid', lat: 44.2848, lng: -73.9853, text: 'The Miracle on Ice, February 22, 1980.' },
  { id: 'edmonton', name: 'Edmonton', city: 'Edmonton', lat: 53.5469, lng: -113.4979, text: 'Gretzky\u2019s Oilers, and the 2020 playoff bubble.' },
  { id: 'florida', name: 'Sunrise, Florida', city: 'Sunrise', lat: 26.1584, lng: -80.3257, text: 'Plastic rats on the ice since 1995.' },
  { id: 'nagano', name: 'Nagano', city: 'Nagano', lat: 36.6486, lng: 138.1948, text: '1998: NHL players and women\u2019s hockey join the Olympics.' },
  { id: 'bern', name: 'Bern', city: 'Bern', lat: 46.958, lng: 7.4672, text: 'One of the biggest standing terraces in hockey.' },
  { id: 'vegas', name: 'Las Vegas', city: 'Las Vegas', lat: 36.1029, lng: -115.1784, text: 'Cup champions in the club\u2019s sixth season.' },
  { id: 'raleigh', name: 'Raleigh', city: 'Raleigh', lat: 35.8033, lng: -78.7219, text: 'Stanley Cup champions in 2006 and 2026.' },
  { id: 'chamonix', name: 'Chamonix', city: 'Chamonix', lat: 45.9237, lng: 6.8694, text: 'First Winter Olympics, 1924.' },
  { id: 'garmisch', name: 'Garmisch-Partenkirchen', city: 'Garmisch-Partenkirchen', lat: 47.4917, lng: 11.0955, text: 'Great Britain\u2019s surprise Olympic gold in 1936.' },
  { id: 'windsor', name: 'Windsor, Nova Scotia', city: 'Windsor', lat: 44.9908, lng: -64.1347, text: 'One of several towns that claim to be hockey\u2019s birthplace, thanks to games on Long Pond.' },
];
