'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { pages } from './site';

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const current = usePathname();
  const button = useRef(null);
  const menu = useRef(null);

  useEffect(() => {
    if (!open) return;
    function escape(e) {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current.focus();
      }
    }
    function outside(e) {
      if (!menu.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  return (
    <header>
      <div className="wrap bar">
        <Link href="/" className="brand" aria-label="Machining Talent home">
          <span>
            Machining <b>Talent</b>
          </span>
        </Link>
        <div ref={menu}>
          <button
            ref={button}
            className="toggle"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            <span>Menu</span>
            <i />
          </button>
          <nav hidden={!open} id="menu" aria-label="Main">
            {pages.map(([url, label]) => (
              <Link
                key={url}
                href={url}
                aria-current={current === url ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
                <span aria-hidden="true">&#8594;</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
