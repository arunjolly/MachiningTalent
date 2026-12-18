import Assembly from '@/components/Assembly';
import BookCallCTA, { Experience } from '@/components/BookCallCTA';

export const metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <>
      <div className="story about-story">
        <div className="sticky-content">
          <section className="hold">
            <div className="wrap stage intro">
              <div className="copy">
                <p className="key">About Machining Talent</p>
                <h1>
                  We recruit like production <em>depends on it.</em>
                </h1>
                <p className="lead">
                  Machining Talent is part of Fulton River, LLC. We focus on precision machining and advanced
                  manufacturing, from Swiss turning and wire EDM to inspection and shop leadership.
                </p>
              </div>
              <Assembly part="gearbox" />
            </div>
          </section>
          <Experience />
        </div>
      </div>
      <BookCallCTA />
    </>
  );
}
