import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { TemplatesGallery } from "@/components/TemplatesGallery";
import { HowItWorks } from "@/components/HowItWorks";
import { DomainSection } from "@/components/DomainSection";
import { PowerBusiness } from "@/components/PowerBusiness";
import { BrandSection } from "@/components/BrandSection";
import { ScaleSection } from "@/components/ScaleSection";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <TemplatesGallery />
        <HowItWorks />
        <DomainSection />
        <PowerBusiness />
        <BrandSection />
        <ScaleSection />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
