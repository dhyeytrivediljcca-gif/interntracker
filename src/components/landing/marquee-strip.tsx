import { Sparkles } from "lucide-react";

const KEYWORDS = [
  { label: "Register", color: "bg-[#8B5CF6] text-white" },
  { label: "Team up", color: "bg-[#F472B6] text-[#1E293B]" },
  { label: "Report weekly", color: "bg-[#FBBF24] text-[#1E293B]" },
  { label: "Get approved", color: "bg-[#34D399] text-[#1E293B]" },
];

export function MarqueeStrip() {
  return (
    <section
      aria-label="Workflow highlights"
      className="relative overflow-hidden border-b-2 border-[#1E293B] bg-[#1E293B] py-4"
    >
      <div className="pg-marquee-track flex w-max items-center gap-6">
        {[0, 1, 2, 3].map((group) => (
          <div key={group} className="flex items-center gap-6 pr-2">
            {KEYWORDS.map((item) => (
              <div
                key={`${group}-${item.label}`}
                className="inline-flex items-center gap-3 whitespace-nowrap"
              >
                <span
                  className={`inline-flex items-center gap-2 rounded-full border-2 border-[#1E293B] px-4 py-1.5 font-heading text-[14px] font-bold shadow-[2px_2px_0_#FFFDF5] ${item.color}`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                  <span>{item.label}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="font-heading text-[18px] font-extrabold text-[#FBBF24]"
                >
                  ✦
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
