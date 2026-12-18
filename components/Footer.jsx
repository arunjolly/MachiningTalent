import Link from 'next/link';
import { pages } from './site';

export default function Footer() {
  return (
    <footer className="wrap">
      <div>
        <strong>Machining Talent</strong>
        <p>Part of Fulton River, LLC</p>
      </div>
      <nav aria-label="Footer">
        {pages.slice(1).map(([url, label]) => (
          <Link key={url} href={url}>
            {label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
