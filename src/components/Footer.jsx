import { PROTOTYPE_NOTICE, TEAM_MEMBERS, TEAM_PROGRAM } from '../data/campusData';

/**
 * Simple formal footer displaying the prototype disclosure and founding team.
 * All team names are loaded from src/data/campusData.js.
 */
export default function Footer() {
  return (
    <footer className="mt-14 border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="max-w-lg">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#0F172A]">PeerGPU</span>
              <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] text-[#64748B]">
                Campus MVP v0.1
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
              {PROTOTYPE_NOTICE} No real payment processing, external server, or user login is
              required for this demonstration build.
            </p>
          </div>

          <div className="md:text-right">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
              Founding Team — {TEAM_PROGRAM}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">
              {TEAM_MEMBERS.join(' · ')}
            </p>
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              Edit team details and campus rates in{' '}
              <code className="rounded bg-[#F1F5F9] px-1 py-0.5 font-mono text-[11px] text-[#475569]">
                src/data/campusData.js
              </code>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

