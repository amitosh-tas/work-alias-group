import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import PastEvents from './pages/PastEvents';
import PastDetail from './pages/PastDetail';
import About from './pages/About';
import Partners from './pages/Partners';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:slug" element={<EventDetail />} />
        <Route path="past-events" element={<PastEvents />} />
        <Route path="past-events/:slug" element={<PastDetail />} />
        <Route path="about" element={<About />} />
        <Route path="partners" element={<Partners />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
