const FOOTER_LINKS = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#how-it-works' },
];

export function Footer() {
    return (
        <footer className="border-t border-white/5 bg-navy-900 px-6 py-12 text-center text-white">
            <div className="mx-auto max-w-6xl">
                {/* Navigation Links */}
                <ul className="flex items-center justify-center gap-8 text-sm font-semibold text-white/80">
                {FOOTER_LINKS.map((link) => (
                    <li key={link.label}>
                        <a 
                        href={link.href}
                        className="transition-colors hover:text-white"
                        >
                            {link.label}
                        </a>
                    </li>
                ))}
                </ul>

                {/* Copyright */}
                <p className="mt-6 text-xs text-white/40 tabular-nums">
                    &copy; {new Date().getFullYear()} Turno. All rights reserved
                </p>
            </div>
        </footer>
    );
}