import { Navbar } from '../components/landing/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { FeaturesSection } from '../components/landing/FeaturesSections';
import { HowItWorksSection } from '../components/landing/HowItWorks';
import { CTASection } from '../components/landing/CTAsection';
import { Footer } from '../components/landing/Footer';
import { ScrollToTop } from '../components/ui/ScrollToTop';
import { AuthModal } from '../components/auth/AuthModal';

export function LandingPage() {
    return (
        <div className='min-h-screen bg-navy-900 font-sans text-white antialiased'>
            <Navbar />
            <main>
                <HeroSection />
                <FeaturesSection />
                <HowItWorksSection />
                <CTASection />
            </main>
            <Footer />
            <ScrollToTop />
            <AuthModal />
        </div>
    );
}
