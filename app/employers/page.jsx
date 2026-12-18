import BookCallCTA, { BookingLink } from '@/components/BookCallCTA';
import Image from 'next/image';

export const metadata = { title: 'Employers' };

export default function EmployersPage() {
  return (
    <>
      <section className="wrap split intro">
        <div>
          <p className="key">For employers</p>
          <h1>
            Recruiting for <em>precision shops.</em>
          </h1>
          <p>
            We specialize in placing vetted CNC and other manufacturing talent that can hold tolerance,
            protect output, and strengthen your floor.
          </p>
          <div className="actions">
            <BookingLink />
          </div>
        </div>
        <Image
          src="/cnc-spindle.jpg"
          width={1000}
          height={750}
          alt="CNC end mill cutting a circular pocket"
          priority
        />
      </section>
      <dl className="metrics wrap">
        <div>
          <dt>Average time to present candidates</dt>
          <dd>5 days</dd>
        </div>
        <div>
          <dt>Roles filled</dt>
          <dd>300+</dd>
        </div>
        <div>
          <dt>Retention at 12 months</dt>
          <dd>91%</dd>
        </div>
      </dl>
      <section className="wrap columns">
        <article>
          <small>01 / Discovery</small>
          <h3>Define the work</h3>
          <p>
            We review the controls, materials and tolerances your team works with, then discuss shifts and
            compensation.
          </p>
        </article>
        <article>
          <small>02 / Screening</small>
          <h3>Check technical depth</h3>
          <p>
            We ask candidates to walk through a past job, from setup and tool selection to the checks they
            made before running production.
          </p>
        </article>
        <article>
          <small>03 / Placement</small>
          <h3>Support the hire</h3>
          <p>We coordinate interviews, help negotiate the offer and check in through the first 90 days.</p>
        </article>
      </section>
      <section className="wrap services">
        <h2>
          Ways to <em>work together</em>
        </h2>
        <ul>
          <li>Direct hire and contract-to-hire recruiting</li>
          <li>Confidential searches for shop leadership</li>
          <li>Compensation benchmarking for technical roles</li>
        </ul>
      </section>
      <BookCallCTA />
    </>
  );
}
