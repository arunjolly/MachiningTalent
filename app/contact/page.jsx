import Link from 'next/link';
import { BookingLink } from '@/components/BookCallCTA';
import { linkedin } from '@/components/site';

export const metadata = { title: 'Contact' };

export default function ContactPage() {
  return (
    <section className="wrap split intro">
      <div>
        <p className="key">Contact</p>
        <h1>
          Book a call with <em>Machining Talent.</em>
        </h1>
        <p>
          Choose a time on Google Calendar to talk through a hiring need or your next move in manufacturing.
        </p>
        <div className="actions">
          <BookingLink />
        </div>
      </div>
      <div className="services">
        <article>
          <h3>Hiring for your shop?</h3>
          <p>
            Bring a job description or tell Arun about the work, the machines and the shift you need to cover.
          </p>
          <Link className="inline-link" href="/employers">
            How we recruit &#8594;
          </Link>
        </article>
        <article>
          <h3>Looking for a role?</h3>
          <p>Tell Arun about the equipment you run and the type of work you want to take on next.</p>
          <a className="inline-link" href={linkedin} target="_blank" rel="noopener noreferrer">
            Connect on LinkedIn &#8599;
          </a>
        </article>
      </div>
    </section>
  );
}
