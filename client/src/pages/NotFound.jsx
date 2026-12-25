import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section className="section">
      <span className="tape tape--red">Offside</span>
      <h1>Icing.</h1>
      <p className="lede">That page went the length of the ice and nobody touched it. Let&rsquo;s get you back to centre.</p>
      <Link to="/" className="btn">Back to centre ice</Link>
    </section>
  );
}
