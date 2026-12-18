import Link from 'next/link';
import Assembly from '@/components/Assembly';
import BookCallCTA, { BookingLink, Experience } from '@/components/BookCallCTA';

const stages = [
  [
    'Plan',
    'Engineering',
    'Project Engineers',
    'Machining Estimators',
    'Machining Planners',
    'Production Schedulers',
  ],
  ['Cut', 'Machining', 'CNC Programmers', 'CNC Machinists', 'CNC Operators', 'Swiss Setup Machinists'],
  ['Verify', 'Quality', 'CMM Programmers', 'Quality Inspectors', 'AS9100 QMS Managers', 'Quality Engineers'],
  [
    'Deliver',
    'Operations',
    'Operations Leaders',
    'Maintenance Technicians',
    'Logistics Coordinators',
    'Automation Engineers',
  ],
];

export default function HomePage() {
  return (
    <>
      <div className="story">
        <div className="sticky-content">
          <section className="hero">
            <div className="hold">
              <div className="wrap stage">
                <div className="copy">
                  <p className="key">Precision manufacturing recruiting</p>
                  <h1>
                    Hire the talent
                    <br />
                    to <em>hold tolerance.</em>
                  </h1>
                  <p className="lead">
                    We connect manufacturers with machinists, engineers and quality leaders who know their way
                    around your machines and materials.
                  </p>
                  <div className="actions">
                    <BookingLink />
                    <a href="#roles">
                      Explore roles <span aria-hidden="true">&#8595;</span>
                    </a>
                  </div>
                </div>
                <Assembly part="impeller" />
              </div>
            </div>
          </section>
          <section id="roles" className="wrap">
            <p className="key">Roles we recruit for</p>
            <h2>
              From first print to <em>final inspection.</em>
            </h2>
            <div className="flow">
              {stages.map(([step, title, ...roles], i) => (
                <article key={step}>
                  <small>
                    0{i + 1} / {step}
                  </small>
                  <h3>{title}</h3>
                  <ul>
                    {roles.map((role) => (
                      <li key={role}>{role}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="actions">
              <Link className="inline-link" href="/employers">
                Hire talent <span aria-hidden="true">&#8594;</span>
              </Link>
              <Link href="/candidates">
                For candidates <span aria-hidden="true">&#8594;</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
      <Experience />
      <BookCallCTA />
    </>
  );
}
