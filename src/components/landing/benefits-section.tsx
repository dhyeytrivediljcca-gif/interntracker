import Link from "next/link";
import { Check, GraduationCap, ShieldCheck } from "lucide-react";
import {
  ButtonArrowCircle,
  PLAYFUL_PRIMARY_CTA_CLASSES,
  PLAYFUL_SECONDARY_CTA_CLASSES,
} from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const STUDENT_BENEFITS = [
  "Guided 4-step internship registration with instant validation",
  "Organized company details, stipend flags, and offer uploads",
  "Team collaboration for up to 6 members via confirmed invites",
  "Weekly progress reporting with auto-numbered week dates",
  "Direct visibility into review status and revision notes",
];

const ADMIN_BENEFITS = [
  "Centralized student directory searchable by name or roll number",
  "Company-wise student rosters with active & completed counts",
  "Dedicated weekly report queue with approve or revision actions",
  "Real-time internship verification and audit trail logging",
  "Live database analytics and filtered CSV / Excel exports",
];

export function BenefitsSection({ portalHref }: { portalHref: string | null }) {
  return (
    <section
      id="benefits"
      className="border-b-2 border-[#1E293B] bg-[#FFFDF5] py-16 sm:py-20 lg:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[72rem] px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#FBBF24] px-3.5 py-1 font-heading text-[12px] font-bold uppercase tracking-[0.06em] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
            Students vs Admins
          </span>
          <h2 className="mt-4 font-heading text-[31px] sm:text-[39px] font-extrabold leading-[1.12] text-[#1E293B]">
            Built Separately for Students and Administrators.
          </h2>
          <p className="mt-3 text-[16px] sm:text-[18px] text-[#64748B]">
            Server-enforced role access keeps student reporting focused and gives
            faculty full cohort oversight.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Student Card — Pink Hard Shadow */}
          <div className="min-w-0 flex flex-col justify-between rounded-[24px] border-2 border-[#1E293B] bg-white p-6 sm:p-8 shadow-[2px_2px_0_#F472B6] sm:shadow-[8px_8px_0_#F472B6]">
            <div>
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border-2 border-[#1E293B] bg-[#F472B6] shadow-[2px_2px_0_#1E293B]">
                  <GraduationCap className="h-6 w-6 text-[#1E293B]" strokeWidth={2.5} />
                </div>
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#7C3AED]">
                    Student Portal
                  </span>
                  <h3 className="font-heading text-[25px] font-extrabold text-[#1E293B]">
                    For Students
                  </h3>
                </div>
              </div>

              <ul className="mt-6 space-y-3.5">
                {STUDENT_BENEFITS.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#34D399]">
                      <Check className="h-3.5 w-3.5 text-[#1E293B]" strokeWidth={2.5} />
                    </span>
                    <span className="text-[15px] leading-[1.55] text-[#1E293B]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t-2 border-[#E2E8F0]">
              <Link
                href={portalHref ?? "/register"}
                className={cn(
                  PLAYFUL_PRIMARY_CTA_CLASSES,
                  "w-full sm:w-auto justify-between sm:justify-center pl-6 pr-3.5"
                )}
              >
                <span>
                  {portalHref ? "Open Student Portal" : "Register as Student"}
                </span>
                <ButtonArrowCircle />
              </Link>
            </div>
          </div>

          {/* Administrator Card */}
          <div className="min-w-0 flex flex-col justify-between rounded-[24px] border-2 border-[#1E293B] bg-white p-6 sm:p-8 shadow-[2px_2px_0_#1E293B] sm:shadow-[8px_8px_0_#1E293B]">
            <div>
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border-2 border-[#1E293B] bg-[#8B5CF6] shadow-[2px_2px_0_#1E293B]">
                  <ShieldCheck className="h-6 w-6 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                    Admin &amp; Faculty Portal
                  </span>
                  <h3 className="font-heading text-[25px] font-extrabold text-[#1E293B]">
                    For Administrators
                  </h3>
                </div>
              </div>

              <ul className="mt-6 space-y-3.5">
                {ADMIN_BENEFITS.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#FBBF24]">
                      <Check className="h-3.5 w-3.5 text-[#1E293B]" strokeWidth={2.5} />
                    </span>
                    <span className="text-[15px] leading-[1.55] text-[#1E293B]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t-2 border-[#E2E8F0]">
              <Link
                href={portalHref ?? "/login"}
                className={cn(
                  PLAYFUL_SECONDARY_CTA_CLASSES,
                  "w-full sm:w-auto px-6"
                )}
              >
                {portalHref ? "Open Admin Portal" : "Administrator Login"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
