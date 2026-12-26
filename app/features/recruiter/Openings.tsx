import { Item } from "../../ui";
import { Icon } from "../../ui";
import { ChevronRight } from "lucide-react";
export function Openings({ page, s, query, set, open }: any) {
  return (
    <>
      {" "}
      {page === "Openings" && (
        <>
          <input
            placeholder="Search openings by title, status or ID"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
          <div className="panel">
            {[...s.jobs]
              .sort((a, b) => Date.parse(b.posted) - Date.parse(a.posted))
              .filter((j) =>
                [j.id, j.status, j.title]
                  .join(" ")
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((j) => (
                <button
                  key={j.id}
                  className="item row"
                  onClick={() => open("Job details", j)}
                >
                  <Icon cat={j.category} />
                  <div className="grow">
                    <b>{j.title}</b>
                    <small>
                      {j.city} · {j.seats} seats · {j.id}
                    </small>
                  </div>
                  <span className="badge">{j.status}</span>
                  <ChevronRight size={16} />
                </button>
              ))}
          </div>
        </>
      )}
    </>
  );
}
