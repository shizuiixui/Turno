import { useState } from 'react';
import { Menu, X} from 'lucide-react';
import logo from '../..assets/logo.png';
import { Button } from '../ui/Button';
import { cn } from '../..utils/cn';

const NAV_LINKS = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#how-it-works' },
];

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 border-b border-white/5 bg-navy-900/70 backdrop-blur-xl">
            <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                <a href="#home" className="flex items-center gap-2.5">
                    <img src ={logo} alt="Turno Logo" className="h-8 w-8"/>
                    <span className="text-xl font-bold tracking-tight text-white">Turno</span>
                </a>

                <ul className="hidden items-center gap-8 md:flex">
                    {NAV_LINKS.map((link) => (
                        <li key={link.href}>
                            <a href={link.href} className="text-sm font-medium text-white/70 transition-colors hover:text-white">
                            {link.label}
                            </a>
                        </li>
                    ))}
                </ul>

                <div className="hidden items-center gap-2 md:flex">
                    <Button variant="ghost" size="sm">Sign In</Button>
                    <Button variant="light" size="sm">Get Started</Button>
                </div>

                <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="rounded-lg p-2 text-white/80 hover:bg-white/5 md:hidden"
                aria-label="Toggle menu"
                aria-expanded={isOpen}
                >
                    {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </nav>

            <div className={cn(
                'overflow-hidden border-t border-white/5 transition-all duration-300 md:hidden',
                isOpen ? 'max-h-80' : 'max-h-0 border transparent'
            )}
            >
                <ul className="flex flex-col gap-1 px-6 py-4">
                    {NAV_LINKS.map((link) => (
                        <li key={link.href}>
                            <a
                            href={link.href}
                            onClick={() => setIsOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/5"
                            >
                                {link.label}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="flex gap-2 px-6 pb-5">
                    <Button variant="outline" size="sm" className="flex-1">Sign In</Button>
                    <Button variant="light" size="sm" className="flex-1">Get Started</Button>
                </div>
            </div>
        </header>
    );
}