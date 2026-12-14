import About from "@/components/shared/About";
import Banner from "@/components/shared/Banner";
import CtaBanner from "@/components/shared/CtaBanner";
import FeaturedServices from "@/components/shared/FeaturedServices";
import PersonalTouch from "@/components/shared/PersonalTouch";
import ServiceCategories from "@/components/shared/ServiceCategories";

export default function Home() {
  return (
    <main className="flex-1">
      <Banner />
      <ServiceCategories />
      <FeaturedServices />
      <About />
      <PersonalTouch />
      <CtaBanner />
    </main>
  );
}
