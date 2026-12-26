import React from "react";

export type AgeBand = "explorers" | "innovators";
export type ParentProgressRecord = { ageBand: AgeBand; completedLessons: string[]; savedLessons: string[]; completedProjects: string[]; updatedAt: number };
type Props = { records: Partial<Record<AgeBand, ParentProgressRecord>>; loading: boolean; error: string; lessonCount: number; onRefresh: () => void; onChooseAge: (ageBand: AgeBand) => void; onAccount: () => void };

function ProgressCard({ ageBand, record, lessonCount, onChooseAge }: { ageBand: AgeBand; record?: ParentProgressRecord; lessonCount: number; onChooseAge: (ageBand: AgeBand) => void }) {
  const explorer = ageBand === "explorers";
  const lessons = record?.completedLessons.length || 0;
  const projects = record?.completedProjects.length || 0;
  const saved = record?.savedLessons.length || 0;
  const percent = Math.min(100, Math.round(lessons / Math.max(1, lessonCount) * 100));
  const updated = record?.updatedAt ? new Date(record.updatedAt * 1000).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "No progress synced yet";
  return <article className={"lh-parent-card " + (explorer ? "is-explorer" : "is-innovator")}>
    <div className="lh-parent-card-top"><span>{explorer ? "LEARNING PROFILE 01" : "LEARNING PROFILE 02"}</span><span>{explorer ? "AGES 5–7" : "AGES 9–12"}</span></div>
    <div className="lh-parent-card-title"><div className="lh-parent-monogram" aria-hidden="true">{explorer ? "LE" : "YI"}</div><div><h3>{explorer ? "Little Explorer" : "Young Innovator"}</h3><p>{explorer ? "Foundations, stories and discovery" : "Deeper thinking, building and investigation"}</p></div></div>
    <div className="lh-parent-progress"><div><span>LESSON PROGRESS</span><b>{lessons} <small>/ {lessonCount}</small></b></div><div className="lh-parent-track"><span style={{ width: percent + "%" }}/></div><small>{percent}% of the learning library completed</small></div>
    <div className="lh-parent-stats"><div><b>{projects}</b><span>Projects completed</span></div><div><b>{saved}</b><span>Saved lessons</span></div></div>
    <div className="lh-parent-card-bottom"><span>Updated: {updated}</span><button type="button" onClick={() => onChooseAge(ageBand)}>Open learning space <span aria-hidden="true">↗</span></button></div>
  </article>;
}

export default function ParentDashboard({ records, loading, error, lessonCount, onRefresh, onChooseAge, onAccount }: Props) {
  const totalLessons = (records.explorers?.completedLessons.length || 0) + (records.innovators?.completedLessons.length || 0);
  const totalProjects = (records.explorers?.completedProjects.length || 0) + (records.innovators?.completedProjects.length || 0);
  return <section className="lh-parent-dashboard" aria-labelledby="lh-parent-title">
    <div className="lh-kicker"><span>FAMILY SPACE</span><i/> PARENT OVERVIEW</div>
    <div className="lh-parent-heading"><div><h1 id="lh-parent-title">Learning, <em>made visible.</em></h1><p>A private overview of progress saved to your parent account. It follows the account across devices.</p></div><div className="lh-parent-actions"><button type="button" onClick={onRefresh}>Refresh progress</button><button type="button" onClick={onAccount}>Account settings</button></div></div>
    {error && <p className="lh-parent-error" role="alert">{error}</p>}
    {loading && <p className="lh-parent-loading" role="status">Loading your family progress…</p>}
    <div className="lh-parent-summary"><div><span>LESSONS COMPLETED</span><b>{totalLessons}</b></div><div><span>PROJECTS COMPLETED</span><b>{totalProjects}</b></div><div><span>LEARNING PROFILES</span><b>02</b></div></div>
    <div className="lh-parent-grid"><ProgressCard ageBand="explorers" record={records.explorers} lessonCount={lessonCount} onChooseAge={onChooseAge}/><ProgressCard ageBand="innovators" record={records.innovators} lessonCount={lessonCount} onChooseAge={onChooseAge}/></div>
    <div className="lh-parent-privacy"><span aria-hidden="true">●</span><p><b>Private by design.</b> Progress is linked to your parent account. The Club House stores learning IDs and completion counts, not children's names, dates of birth or school details.</p></div>
  </section>;
}
