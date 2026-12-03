import React from 'react';
import { Award, Calendar, CheckCircle2, Target } from 'lucide-react';

export default function PatternsTab({ summary }) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3 sm:space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-sky-700 font-semibold text-sm sm:text-base">
            <Target className="w-5 h-5 shrink-0" />
            <h2>Data-Backed Patterns to Win Overall (Without Winning All Booths)</h2>
          </div>
          <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-700">
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">1. The 91-Booth Parity Zone:</strong> Across 91 booths where BJP&apos;s 2022 margin was ≤50 (or INC won), the combined net margin was only <strong>+671 votes</strong> across 20,780 polled votes. Congress only needs to focus its offensive swing here and in 18 High-Volume Battlegrounds.
            </li>
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">2. Turnout Drop = Congress Vulnerability:</strong> Total EVM turnout fell by <strong>6,947 votes</strong> from 2022 (47,032) to 2024 (40,085), and <strong>78% of that drop (5,426 votes)</strong> came directly out of Congress&apos;s tally—especially in Laxmanjhula (118), Kunau (111), Neelkanth (125), Maral (122), Chila (109), Kimsar (112), and Dharkot (113).
            </li>
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">3. Urban/Semi-Urban Dugadda &amp; Laxmanjhula Leverage:</strong> Dugadda (Booths 22–25) is a proven Congress fortress (won all 4 booths in 2022). Laxmanjhula (Booths 118–121) has 2,529+ votes; cutting BJP&apos;s lead there + recovering 2022 turnout is worth ~1,000 net votes alone.
            </li>
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">4. 2,155 Anti-Establishment Votes (2024):</strong> 11 independents (1,481 votes, led by Ashutosh Singh with 512) + NOTA (674) peaked in Pokharkhal (131/132), Shaktikhal (133/134), Mohanchatti (164/165), Kharik (142/143), and Kunau (111). Preventing third-party splitting is essential.
            </li>
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">5. Booth Anomalies Flagged:</strong> Booth 107 (Banas Talla) had 0 votes in 2022 but 301 in 2024; Booth 110 (Ganga Bhogpur) had 900 votes in 2022 (+507 BJP) but dropped to 10 votes in 2024; Patna Booths 116+117 merged into Booth 116 in 2024.
            </li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3 sm:space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm sm:text-base">
            <Calendar className="w-5 h-5 shrink-0" />
            <h2>Upcoming Election &amp; Ground Context (2025–2027)</h2>
          </div>
          <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-700">
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">Next Election Timeline:</strong> The <strong>Uttarakhand Legislative Assembly Election</strong> for all 70 seats—including <strong>36-Yamkeshwar</strong>—is expected in <strong>early 2027 (around February 2027)</strong>, with ECI summary electoral roll revisions underway.
            </li>
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">Major Candidate Shift (2024):</strong> <strong>Shailendra Singh Rawat</strong>, who was Congress&apos;s 2022 candidate (17,980 votes), rejoined the BJP in early 2024. While Congress must rebuild with a fresh, locally rooted candidate, BJP faces internal ticket-contention friction between incumbent MLA <strong>Renu Bisht</strong> and Rawat.
            </li>
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">Key Local Issues in Yamkeshwar:</strong>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-xs text-slate-600">
                <li><strong>Ankita Bhandari Case Aftermath:</strong> Occurred within Yamkeshwar; accountability and resort-demolition scrutiny remain sensitive political issues.</li>
                <li><strong>Rural Infrastructure &amp; Palayan (Migration):</strong> &gt;90% rural electorate facing monsoon road damage, healthcare/education gaps, and human-wildlife (leopard/crop) conflict.</li>
                <li><strong>2025 Local Body Cycle:</strong> Municipal elections (Jan 2025, incl. Dugadda/Kotdwar belt) and Panchayat elections (July 2025 across Yamkeshwar &amp; Dugadda blocks) established the active grassroots pradhan/ward network ahead of 2027.</li>
              </ul>
            </li>
            <li className="p-3 rounded-lg bg-rose-50/60 border border-rose-200">
              <strong className="text-rose-800">SIR (Special Intensive Revision) 2025–2026 Impact:</strong>
              <ul className="list-disc pl-5 mt-1 space-y-1 text-xs text-slate-700">
                <li><strong>Statewide Drop:</strong> Uttarakhand&apos;s electoral roll fell from <strong>84,29,459</strong> (Jan 2025) to <strong>71,58,949</strong> — with <strong>17,05,130 deletions</strong> vs <strong>4,01,276 additions</strong> (over 8.26 lakh under ASDD: Absent, Shifted, Dead, Duplicate).</li>
                <li><strong>Yamkeshwar Impact:</strong> Primary SIR phases recorded a net reduction of <strong>over 7,400 voters (~8.4% net roll drop)</strong> across Yamkeshwar&apos;s polling parts.</li>
                <li><strong>Political Dispute:</strong> Congress alleged bulk, unverified Form-7 deletion applications targeting opposition/migrant voters; BJP defended SIR as statutory cleanup of duplicate/shifted/dead entries.</li>
                <li><strong>2027 Counter-Strategy:</strong> Audit Booth-Level SIR deletion lists in the <strong>91-Booth Parity Zone</strong> and <strong>Balli/Thalnadi &amp; Dugadda</strong> strongholds, and run booth-level <strong>Form-6 re-inclusion drives</strong> (via <code className="px-1 py-0.5 rounded bg-white border border-rose-200 text-sky-700">voters.eci.gov.in</code>, ECINet, and BLOs) before Summary Revision deadlines.</li>
              </ul>
            </li>
            <li className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <strong className="text-slate-900">Source Data Integrity Notes:</strong>
              <p className="mt-1">{summary.y2022.data_note}</p>
              <p className="mt-1">{summary.y2024.data_note}</p>
            </li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white border border-emerald-200 rounded-xl p-4 sm:p-5 space-y-3 sm:space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm sm:text-base">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <h2>2027 White Tactics (Ground Organization &amp; Roll Defense)</h2>
          </div>
          <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-700">
            <li className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-100">
              <strong className="text-slate-900">1. BLA &amp; Form-6 Roll Protection:</strong> Audit ~7,400+ SIR deletions across all 175 booths—prioritizing SIR-vulnerable booths (Ganga Bhogpur #110, Kunau #111, Kinsur #146, Sigaddi #84, Ghaykhal #85, Majiyadi #47, Katud Dhar #49, Dugadda #22–25)—and file Form-6 re-inclusions for migrant/hill families before Summary Revision closes.
            </li>
            <li className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-100">
              <strong className="text-slate-900">2. Recover 5,426 Missing 2024 INC Voters:</strong> Deploy booth teams in the top turnout-drop hotspots (Laxmanjhula #118, Kunau #111, Neelkanth #125, Maral #122, Chila #109, Kimsar #112, Dharkot #113, Mandai #48, Ramdi #41).
            </li>
            <li className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-100">
              <strong className="text-slate-900">3. Hyper-Local Hill Manifesto:</strong> Focus on monsoon road repairs, <em>palayan</em> (migration/jobs), rural healthcare, and human-wildlife (leopard/crop) conflict for the &gt;90% rural electorate.
            </li>
            <li className="p-3 rounded-lg bg-emerald-50/40 border border-emerald-100">
              <strong className="text-slate-900">4. Service Voter &amp; Migrant Outreach:</strong> In 2022, postal ballots (2,104 service voters) went 796 BJP vs. 277 INC (-519). Build a dedicated ex-servicemen outreach cell and coordinate transport/leave for Yamkeshwar migrants in Dehradun, Rishikesh, Kotdwar, and Delhi-NCR.
            </li>
          </ul>
        </div>

        <div className="bg-white border border-rose-200 rounded-xl p-4 sm:p-5 space-y-3 sm:space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-rose-700 font-semibold text-sm sm:text-base">
            <Award className="w-5 h-5 shrink-0" />
            <h2>2027 Hardball Tactics (Legal Political Warfare)</h2>
          </div>
          <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-700">
            <li className="p-3 rounded-lg bg-rose-50/40 border border-rose-100">
              <strong className="text-slate-900">1. Exploit BJP Ticket War (Renu Bisht vs. Shailendra Rawat):</strong> Only one can get the 2027 BJP ticket. Quietly cultivate the sidelined faction&apos;s block <em>pradhans</em> and Kshetra Panchayat members (July 2025 cycle) to trigger rebel candidacies, cross-voting, or abstention in BJP pockets.
            </li>
            <li className="p-3 rounded-lg bg-rose-50/40 border border-rose-100">
              <strong className="text-slate-900">2. Weaponize SIR Deletions via RTIs &amp; ECI Objections:</strong> Demand disclosure of bulk Form-7 objectors in Yamkeshwar and frame wrongful deletions on local WhatsApp networks as an attack on native Pahadi villagers&apos; voting rights.
            </li>
            <li className="p-3 rounded-lg bg-rose-50/40 border border-rose-100">
              <strong className="text-slate-900">3. Surgical Anti-Incumbency Reels:</strong> Keep the Ankita Bhandari case aftermath and resort demolition accountability active in women&apos;s/youth WhatsApp groups alongside hyper-local video clips of damaged roads and stalled projects.
            </li>
            <li className="p-3 rounded-lg bg-rose-50/40 border border-rose-100">
              <strong className="text-slate-900">4. Neutralize the 2,155-Vote Spoiler Pool &amp; Shave Top-15 BJP Leads:</strong> Co-opt potential independent/UKD spoilers early (Pokharkhal #131/132, Shaktikhal #133/134, Mohanchatti #164/165, Kharik #142/143) and run local grievance drives in Top-15 BJP strongholds to shave 25–30% off their 2,951-vote lead (~740–885 net votes saved).
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
