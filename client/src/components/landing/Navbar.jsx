import { useState } from 'react';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#how-it-works' },
];

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const { isAuthenticated, user, openAuthModal, logout } = useAuth();
    const navigate = useNavigate();

    const handleDashboardClick = () => {
        if (user?.apartmentId) {
            navigate('/dashboard');
        } else {
            navigate('/onboarding');
        }
    };

    return (
        <header className="sticky top-0 z-50 border-b border-white/5 bg-navy-900/70 backdrop-blur-xl">
            <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
                <a href="#home"   className="flex w-fit items-center justify-self-start rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
>
                    <img src={logo} alt="Turno Logo" className="h-8 w-auto"/>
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

                <div className="hidden items-center justify-end gap-2 md:flex">
                    {isAuthenticated ? (
                        <div className="flex items-center gap-2">
                            <Button variant="light" size="sm" onClick={handleDashboardClick} className="gap-1.5">
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </Button>
                            <Button variant="ghost" size="sm" onClick={logout} title="Sign Out" className="px-2.5 text-white/60 hover:text-white">
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </div>
                    ) : (
                        <>
                            <Button variant="ghost" size="sm" onClick={() => openAuthModal('login')}>
                                Sign In
                            </Button>
                            <Button variant="light" size="sm" onClick={() => openAuthModal('register')}>
                                Get Started
                            </Button>
                        </>
                    )}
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

            {/* Mobile Drawer */}
            <div className={cn(
                'overflow-hidden border-t border-white/5 transition-all duration-300 md:hidden',
                isOpen ? 'max-h-80' : 'max-h-0 border-transparent'
            )}>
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
                    {isAuthenticated ? (
                        <>
                            <Button variant="light" size="sm" onClick={() => { setIsOpen(false); handleDashboardClick(); }} className="flex-1 gap-1.5">
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => { setIsOpen(false); logout(); }} className="px-3">
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline" size="sm" onClick={() => { setIsOpen(false); openAuthModal('login'); }} className="flex-1">
                                Sign In
                            </Button>
                            <Button variant="light" size="sm" onClick={() => { setIsOpen(false); openAuthModal('register'); }} className="flex-1">
                                Get Started
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}