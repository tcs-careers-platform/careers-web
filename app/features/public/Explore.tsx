import { useState } from "react";
import {
  Bookmark,
  ChevronDown,
  SlidersHorizontal,
  LayoutGrid,
  List,
  MapPin,
  Search,
  X,
  GitCompareArrows,
} from "lucide-react";
import { parseSearch } from "../../search";
import { Card, Group, Item } from "../../ui";
import { Art } from "../../art";
export function Explore({
  s,
  p,
  open,
  act,
  save,
  page,
  appFor,
  hidden,
  toast,
}: any) {
  const [text, q] = useState(""),
    [location, loc] = useState(""),
    [filters, set] = useState<Item>({}),
    [order, sort] = useState("Most recent"),
    [grid, view] = useState(true),
    [limit, more] = useState(8),
    [mobile, show] = useState(false),
    [compare, pick] = useState<string[]>([]),
    [comparing, enable] = useState(false);
  const saved = page === "Saved jobs";
  const groups: Item = {
    "Work mode": ["Hybrid", "On-site", "Remote"],
    Experience: ["0–2 years", "3–5 years", "6–9 years", "10+ years"],
    "Job category": s.categories,
    "Job type": ["Full-time", "Internship"],
    "Career level": ["Graduate", "Professional", "Internship"],
  };
  const attr: Item = {
    "Work mode": "mode",
    "Job category": "category",
    "Job type": "employment",
    "Career level": "program",
  };
  function matches(j: Item, k: string, x: string) {
    if (k === "Experience") {
      let [a, b] = x.match(/\d+/g)!.map(Number);
      return j.years <= (b ?? 60) && j.maximum >= a;
    }
    return j[attr[k]] === x;
  }
  const term = text.toLowerCase().trim();
  const intent = parseSearch(text, s.cities);
  const base = s.jobs.filter(
    (j: Item) =>
      j.status === "Open" &&
      Date.parse(j.deadline) > Date.now() &&
      (!saved || p.saved.includes(j.id)) &&
      (!location || j.city === location) &&
      intent.match(j),
  );
  const active = Object.keys(filters).filter((k) => filters[k].length);
  const include = (j: Item, except = "") =>
    active.every(
      (k) => k === except || filters[k].some((v: string) => matches(j, k, v)),
    );
  const data = base
    .filter((j: Item) => include(j))
    .sort((a: Item, b: Item) =>
      order === "Most recent"
        ? Date.parse(b.posted) - Date.parse(a.posted)
        : order === "Closing soon"
          ? Date.parse(a.deadline) - Date.parse(b.deadline)
          : a.title.localeCompare(b.title),
    );
  function reset() {
    q("");
    loc("");
    set({});
    more(8);
  }
  function toggle(k: string, x: string) {
    const list = filters[k] || [];
    set({
      ...filters,
      [k]: list.includes(x)
        ? list.filter((v: string) => v !== x)
        : [...list, x],
    });
    more(8);
  }
  return (
    <div hidden={hidden}>
      <div className={"hero " + (saved ? "saved" : "")}>
        <Art />
        <div className="shell">
          <h1>
            {saved ? "Saved jobs" : "Find your next role"}
            <em>.</em>
          </h1>
          <form
            className="search row"
            onSubmit={(e) => {
              e.preventDefault();
              document
                .getElementById("results")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <label>
              <Search size={22} />
              <input
                aria-label="Search jobs"
                placeholder="Job title, skill, or job ID"
                value={text}
                onChange={(e) => {
                  q(e.target.value);
                  more(8);
                }}
              />
              {text && (
                <button
                  type="button"
                  aria-label="Clear query"
                  onClick={() => q("")}
                >
                  <X size={16} />
                </button>
              )}
            </label>
            <label className="location">
              <MapPin size={21} />
              <select
                aria-label="Location"
                value={location}
                onChange={(e) => {
                  loc(e.target.value);
                  more(8);
                }}
              >
                <option value="">All locations</option>
                {s.cities.map((c: string) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
            <button className="primary">Search jobs</button>
          </form>
          <div className="trending row">
            <b>Popular</b>
            {["Python", "Java", "Data Science", "Cloud", "UX Design"].map(
              (t) => (
                <button
                  className={text === t ? "on" : ""}
                  key={t}
                  onClick={() => {
                    reset();
                    q(t);
                  }}
                >
                  {t}
                </button>
              ),
            )}
          </div>
        </div>
      </div>
      <div id="results" className="shell results">
        <aside className={mobile ? "show" : ""}>
          <div className="row filterTitle">
            <SlidersHorizontal size={18} />
            <h2>Filters</h2>
            <span className="grow" />
            <button className="link" onClick={reset}>
              Reset all
            </button>
            <button
              className="mobile"
              aria-label="Close filters"
              onClick={() => show(false)}
            >
              <X />
            </button>
          </div>
          {Object.entries(groups).map(([k, values]: any) => (
            <Group title={k} key={k}>
              {values.map((x: string) => (
                <label className="check" key={x}>
                  <input
                    type="checkbox"
                    checked={filters[k]?.includes(x) || false}
                    onChange={() => toggle(k, x)}
                  />
                  {x}
                  <small>
                    {
                      base.filter(
                        (j: Item) => include(j, k) && matches(j, k, x),
                      ).length
                    }
                  </small>
                </label>
              ))}
            </Group>
          ))}
          <button className="mobile primary" onClick={() => show(false)}>
            Show {data.length} jobs
          </button>
        </aside>
        <div className="listing">
          <div className="row controls">
            <h2>
              {saved
                ? "Saved jobs"
                : active.length || text || location
                  ? "Matching jobs"
                  : "All jobs"}{" "}
              <span>{data.length}</span>
            </h2>
            <span className="grow" />
            <button
              className="mobile"
              aria-label="Filters"
              onClick={() => show(true)}
            >
              <SlidersHorizontal size={19} />
            </button>
            <label className="sort row">
              <span>Sort by</span>
              <select
                aria-label="Sort jobs"
                value={order}
                onChange={(e) => sort(e.target.value)}
              >
                <option>Most recent</option>
                <option>Closing soon</option>
                <option>Job title</option>
              </select>
              <ChevronDown size={15} />
            </label>
            <div className="views row">
              {[LayoutGrid, List].map((I, i) => (
                <button
                  key={i}
                  aria-label={i ? "List view" : "Grid view"}
                  onClick={() => view(!i)}
                  className={grid === !i ? "chosen" : ""}
                >
                  <I size={18} />
                </button>
              ))}
            </div>
          </div>
          {(term || (saved && p.searches.length > 0)) && (
            <div className="row wrap shortcuts">
              {intent.chips.map((x) => (
                <span className="badge" key={x}>
                  {x}
                </span>
              ))}
              {intent.days && (
                <p role="status">
                  No confirmed daytime matches. Shift schedules for the roles
                  below are unknown.
                </p>
              )}
              {term && (
                <button
                  className="link"
                  onClick={() =>
                    act(
                      "search",
                      { id: text.slice(0, 80), version: p.version },
                      {},
                      "Search preferences updated",
                    )
                  }
                >
                  <Bookmark size={15} />
                  {p.searches.includes(text) ? "Remove alert" : "Save search"}
                </button>
              )}
              {saved &&
                p.searches.map((x: string) => (
                  <button key={x} onClick={() => q(x)}>
                    {x}
                  </button>
                ))}
            </div>
          )}
          <div className={grid ? "cards" : "cards single"}>
            {data.slice(0, limit).map((j: Item) => (
              <Card
                key={j.id}
                j={j}
                view={() => open("Job details", j)}
                save={() => save(j)}
                saved={p.saved.includes(j.id)}
                applied={!!appFor(j.id)}
                compare={compare.includes(j.id)}
                comp={
                  comparing
                    ? () =>
                        compare.includes(j.id)
                          ? pick(compare.filter((x) => x !== j.id))
                          : compare.length === 3
                            ? toast("Select up to three roles")
                            : pick([...compare, j.id])
                    : null
                }
              />
            ))}
          </div>
          {data.length === 0 ? (
            <div className="empty">
              <Search />
              <h2>
                {saved && !p.saved.length
                  ? "No saved jobs yet"
                  : "No matching jobs"}
              </h2>
              <p>
                {saved && !p.saved.length
                  ? "Use the bookmark on a role to save it here."
                  : "Try a broader search or reset your filters."}
              </p>
              <button className="secondary" onClick={reset}>
                Reset search
              </button>
            </div>
          ) : (
            <div className="row endlist wrap">
              {data.length > limit && (
                <button className="secondary" onClick={() => more(limit + 8)}>
                  Show more jobs
                </button>
              )}
              <button
                className="link"
                onClick={() => {
                  enable(!comparing);
                  pick([]);
                }}
              >
                <GitCompareArrows size={17} />
                {comparing ? "Cancel comparison" : "Compare jobs"}
              </button>
            </div>
          )}
          {comparing && (
            <div className="comparebar row">
              <button onClick={() => enable(false)}>
                <X size={18} />
              </button>
              <button
                className="primary"
                disabled={compare.length < 2}
                onClick={() =>
                  open(
                    "Compare roles",
                    s.jobs.filter((x: Item) => compare.includes(x.id)),
                  )
                }
              >
                Compare ({compare.length}/3)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
