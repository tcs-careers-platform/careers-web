import { Item } from "../../ui";
import { ArrowRight, ChevronRight } from "lucide-react";
export function Dashboard({ page, s, go, open, actions, row }: any) {
  return (
    <>
      {" "}
      {page === "Dashboard" && (
        <>
          <div className="stats">
            {[
              ["My applications", s.apps.length],
              ["Saved jobs", s.profile.saved.length],
              ["Hiring drives", s.drives.length],
            ].map(([t, n]) => (
              <button key={t} className="panel metric" onClick={() => go(t)}>
                <small>{t} ↗</small>
                <h1>{n}</h1>
              </button>
            ))}
          </div>
          <div className="row wrap">
            <h2 className="grow">My next steps</h2>
            <button className="primary" onClick={() => go("Explore jobs")}>
              Explore jobs <ArrowRight size={16} />
            </button>
          </div>
          <div className="panel">
            {s.drafts.map((d: Item) => {
              const j = s.jobs.find((j: Item) => j.id === d.id);
              return (
                j && (
                  <button
                    key={d.id}
                    className="item row"
                    onClick={() => open("Apply for role", j)}
                  >
                    Resume draft · {j.title}
                    <ChevronRight />
                  </button>
                )
              );
            })}
            {s.apps.filter((a: Item) => actions[a.stage]).map(row)}
            {!s.drafts.length &&
              !s.apps.some((a: Item) => actions[a.stage]) && (
                <p>
                  No pending tasks. Explore openings or update your profile to
                  get started.
                </p>
              )}
          </div>
          <div className="row wrap">
            <h2 className="grow">Your profile</h2>
            <button className="link" onClick={() => open("My profile")}>
              Edit profile →
            </button>
          </div>
          <div className="panel stack">
            <b>
              {s.profile.title} · {s.profile.city}
            </b>
            <p>{s.profile.skills}</p>
          </div>
        </>
      )}
    </>
  );
}
