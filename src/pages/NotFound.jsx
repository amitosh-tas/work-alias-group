import { A } from '../components/Transition';
import { PageHero } from '../components/UI';
import usePageMeta from '../lib/usePageMeta';

export default function NotFound() {
  usePageMeta('Page not found — ALIAS Group');
  return (
    <PageHero eyebrow="404" lines={['Lost in', 'the night']} lead="This page took its mask off and left.">
      <p style={{ marginTop: 32 }}><A className="btn" to="/">Back home</A></p>
    </PageHero>
  );
}
