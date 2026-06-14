import HeroSection from "@/app/components/HeroSection";
import FeaturedProducts from "@/app/components/FeaturedProducts";
import WhySection from "@/app/components/WhySection";
import HowItWorks from "@/app/components/HowItWorks";

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturedProducts />
      <WhySection />
      <HowItWorks />
    </>
  );
}