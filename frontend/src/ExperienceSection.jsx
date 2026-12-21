import Section from "./Section";
import profile from "./profile";

// Work history and education, from src/profile.js.
export default function ExperienceSection({ open, onToggle }) {
  return (
    <Section id="experience" title="Experience" meta="Where I've worked" open={open} onToggle={onToggle}>
      <ol>
        {profile.experience.map(({ company, place, role, dates, summary }) => (
          <li key={dates} className="mb-4 border-2 border-black bg-[#ffe9c9] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-3xl uppercase tracking-wide">
                {company}, {place}
              </h3>
              <span className="text-xl text-[#374151]">{dates}</span>
            </div>
            <p className="mb-2 text-xl text-[#374151]">{role}</p>
            <p className="text-2xl leading-7 text-[#1f2937]">{summary}</p>
          </li>
        ))}
      </ol>
      <p className="text-xl">Education: {profile.education}</p>
    </Section>
  );
}
