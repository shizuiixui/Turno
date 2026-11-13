import { Navbar } from '../components/landing/Navbar';
import { HeroSection } from '../components/landing/HeroSection';

export function LandingPage() {
    return (
        <div className='min-h-screen bg-navy-900 font-sans text-white antaliased'>
            <Navbar />
            <main>
                <HeroSection />
            </main>
        </div>
    );
}