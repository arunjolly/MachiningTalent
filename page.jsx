import Image from 'next/image';
import BookCallCTA, { Experience } from '@/components/BookCallCTA';

export const metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <>
      <section className="wrap split intro">
        <div>
          <p className="key">About Machining Talent</p>
          <h1>
            We recruit like production <em>depends on it.</em>
          </h1>
          <p>
            Machining Talent is part of Fulton River, LLC. We focus on precision machining and advanced
            manufacturing, from Swiss turning and wire EDM to inspection and shop leadership.
          </p>
        </div>
        <Image
          src="/cnc-gearcut.jpg"
          width={612}
          height={408}
          alt="A CNC tool approaching a machined rotor"
          priority
        />
      </section>
      <Experience />
      <BookCallCTA />
    </>
  );
}
