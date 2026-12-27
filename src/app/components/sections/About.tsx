import Link from "next/link";
import TrainerCard from "../ui/TrainerCard";

export default function About() {
  return (
    <section id="about" className="relative py-16 sm:py-20 lg:py-24">
      <div className="section-container">
        <h2 className="section-heading-gradient text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-10 sm:mb-14">
          About Me
        </h2>
        <div className="about-grid">
          <TrainerCard />
          <div className="about-copy">
            <p>
              I spent a year as a software engineering intern at QuickIntell, working on healthcare document processing,
              product features, testing and production debugging.
            </p>
            <p>
              Outside that, I build products end to end, research applied ML for edge security and respiratory audio, and
              contribute to open source.
            </p>
            <Link href="/about" className="neubrutalism-button">
              Read my story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
