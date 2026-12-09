import About from "@/components/shared/About";
import Banner from "@/components/shared/Banner";
import ServiceCategories from "@/components/shared/ServiceCategories";

export default function Home() {
  return (
    <main className="flex-1">
      <Banner />
      <ServiceCategories />
      <About />
    </main>
  );
}
