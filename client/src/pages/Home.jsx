import { Link } from 'react-router';
import Scoreboard from '../components/Scoreboard.jsx';
import { Icon } from '../components/Icon.jsx';
import { TEAMS, COUNTRY_COUNT } from '../data/teams.js';
import { LEAGUES } from '../data/leagues.js';
import { CUP_WINNERS, titlesByTeam } from '../data/cup.js';
import { EVENTS } from '../data/timeline.js';
import '../styles/home.css';

// Pick a story that changes each day but stays put for the whole day.
function storyOfTheDay() {
  const d = new Date();
  const seed = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  return EVENTS[seed % EVENTS.length];
}

export default function Home() {
  const story = storyOfTheDay();
  const champions = CUP_WINNERS.filter((w) => w.winner).length;
  const latest = [...CUP_WINNERS].reverse().find((w) => w.winner);
  const top = titlesByTeam().slice(0, 5);

  return (
    <>
      <section className="hero">
        <div className="hero__inner">
          <span className="tape tape--red">Est. 1875, Montréal</span>
          <h1 className="hero__title">
            Every rink
            <br />
            has a <span className="hero__scribble">story</span>
          </h1>
          <p className="lede">
            Clubs from Kushiro to Cardiff, a Cup with a hundred years of names on it, and the fans who throw octopuses,
            rats and teddy bears onto the ice. Pull up a seat on the boards.
          </p>
          <div className="hero__cta">
            <Link to="/map" className="btn btn--red">
              Open the map <Icon name="arrow" size={18} />
            </Link>
            <Link to="/play" className="btn btn--ghost">
              Play Home Ice
            </Link>
          </div>
        </div>
        <div className="hero__rink" aria-hidden="true">
          <div className="hero__circle" />
          <div className="hero__dot" />
        </div>
      </section>

      <div className="section section--tight">
        <Scoreboard />
      </div>

      <section className="section">
        <span className="tape">Four ways in</span>
        <div className="tiles">
          <Link to="/map" className="board tile" style={{ '--kick-color': 'var(--blue)' }}>
            <span className="tile__num num">{TEAMS.length}</span>
            <h3>The map</h3>
            <p>
              Top-flight clubs in {LEAGUES.length} leagues across {COUNTRY_COUNT} countries, plus the places where
              hockey history happened.
            </p>
          </Link>
          <Link to="/cup" className="board tile" style={{ '--kick-color': 'var(--kick)' }}>
            <span className="tile__num num">{champions}</span>
            <h3>The Cup</h3>
            <p>Spin a 3D Stanley Cup and read every NHL-era champion off its bands. Latest: {latest.winner}, {latest.year}.</p>
          </Link>
          <Link to="/timeline" className="board tile" style={{ '--kick-color': 'var(--red)' }}>
            <span className="tile__num num">{EVENTS.length}</span>
            <h3>The stick</h3>
            <p>From a wooden block in a Montréal rink to the PWHL, laid out along a hockey stick.</p>
          </Link>
          <Link to="/play" className="board tile" style={{ '--kick-color': 'var(--ink)' }}>
            <span className="tile__num num">5</span>
            <h3>Home Ice</h3>
            <p>We name a club, you drop a pin where it plays. Five rounds. How well do you know the map?</p>
          </Link>
        </div>
      </section>

      <section className="section split">
        <article className="story board" style={{ '--kick-color': 'var(--red)' }}>
          <span className="eyebrow">Story of the day · {story.date || story.year}</span>
          <h2 className="story__title">{story.title}</h2>
          <p>{story.body}</p>
          <Link to={`/timeline#y${story.year}`} className="story__link">
            See it on the stick <Icon name="arrow" size={16} />
          </Link>
        </article>

        <aside className="banners" aria-labelledby="banners-title">
          <h2 id="banners-title" className="banners__title">Most banners</h2>
          <p className="banners__sub">Stanley Cups won in the NHL era</p>
          <ol className="banners__list">
            {top.map(([team, n], i) => (
              <li key={team}>
                <span className="banners__rank num">{i + 1}</span>
                <span className="banners__team">{team}</span>
                <span className="banners__count num">{n}</span>
              </li>
            ))}
          </ol>
          <Link to="/cup" className="story__link">
            Every champion <Icon name="arrow" size={16} />
          </Link>
        </aside>
      </section>
    </>
  );
}
