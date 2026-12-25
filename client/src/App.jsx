import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import Shell from './components/Shell.jsx';
import { useKonami } from './lib/konami.js';
import Home from './pages/Home.jsx';
import Timeline from './pages/Timeline.jsx';
import NotFound from './pages/NotFound.jsx';

// The map and the 3D Cup pull in big libraries, so they load only when visited.
const MapPage = lazy(() => import('./pages/MapPage.jsx'));
const CupPage = lazy(() => import('./pages/CupPage.jsx'));
const PlayPage = lazy(() => import('./pages/PlayPage.jsx'));

const TITLES = {
  '/': 'PuckTales \u00b7 hockey, rink by rink',
  '/map': 'The map \u00b7 PuckTales',
  '/cup': 'The Cup \u00b7 PuckTales',
  '/timeline': 'The stick \u00b7 PuckTales',
  '/play': 'Home Ice \u00b7 PuckTales',
};

export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] || 'PuckTales';
    // A #year link scrolls itself into place; anything else starts at the top.
    if (!hash) window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  useKonami();

  return (
    <Shell>
      <Suspense fallback={<div className="loading">Flooding the ice…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/cup" element={<CupPage />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Shell>
  );
}
