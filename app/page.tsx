import LandingMotion from "@/components/LandingMotion";
import EditorialHero from "@/components/EditorialHero";
import LandingEditorialSections from "@/components/LandingEditorialSections";
import Header from "@/components/Header";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background font-sans text-foreground selection:bg-accent-teal/30 selection:text-accent-teal">
      <LandingMotion />
      <Header />

      <EditorialHero />
      <LandingEditorialSections />
    </div>
  );
}
