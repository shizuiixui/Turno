import { Navbar } from '../components/landing/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { FeaturesSection } from '../components/landing/FeaturesSections';
import { HowItWorksSection } from '../components/landing/HowItWorks';

export function LandingPage() {
    return (
        <div className='min-h-screen bg-navy-900 font-sans text-white antialiased'>
            <Navbar />
            <main>
                <HeroSection />
                <FeaturesSection />
                <HowItWorksSection />
            </main>
        </div>
    );
}