import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { pages } from './routes';

const Events = pages.events, EventDetail = pages['events/:slug'];
const PastEvents = pages['past-events'], PastDetail = pages['past-events/:slug'];
const About = pages.about, Partners = pages.partners, NotFound = pages['*'];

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
