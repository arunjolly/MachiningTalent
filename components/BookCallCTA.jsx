import { calendar, linkedin } from './site';

export function BookingLink() {
  return (
    <a className="primary" href={calendar} target="_blank" rel="noopener noreferrer">
      Book a call <span aria-hidden="true">&#8599;</span>
    </a>
  );
}

export function Experience() {
  return (
    <section className="experience">
      <div className="wrap split">
        <div className="years">
          <strong>20</strong> <em>years</em>
        </div>
        <div>
          <p className="key">Your recruiter</p>
          <h2>Arun Jolly</h2>
          <p>
            I’ve spent 20 years recruiting. When a shop needs a machinist, I want to know who sets up the job,
            what the first piece has to prove and which decisions the machinist makes on their own. Those
            details shape the shortlist.
          </p>
          <a className="inline-link" href={linkedin} target="_blank" rel="noopener noreferrer">
            Meet me on LinkedIn <span aria-hidden="true">&#8599;</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export default function BookCallCTA() {
  return (
    <section className="wrap call">
      <h2>
        Who do you need <em>on your team?</em>
      </h2>
      <BookingLink />
    </section>
  );
}
