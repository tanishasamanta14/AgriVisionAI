import CTASection from '../components/CTASection'
import FAQSection from '../components/FAQSection'
import FeaturesSection from '../components/FeaturesSection'
import HeroSection from '../components/HeroSection'
import HowItWorksSection from '../components/HowItWorksSection'
import StatsSection from '../components/StatsSection'
import SupportedPlantsSection from '../components/SupportedPlantsSection'
import WhyChooseSection from '../components/WhyChooseSection'
import MainLayout from '../layouts/MainLayout'

/**
 * AgriVision AI Landing Page composing all Phase 2 sections.
 */
function LandingPage({ apiStatus }) {
  return (
    <MainLayout apiStatus={apiStatus}>
      {(openModal) => (
        <>
          <HeroSection />
          <StatsSection />
          <FeaturesSection />
          <HowItWorksSection />
          <SupportedPlantsSection />
          <WhyChooseSection />
          <CTASection onOpenModal={openModal} />
          <FAQSection />
        </>
      )}
    </MainLayout>
  )
}

export default LandingPage
