import { approvals } from "./features/manager/metrics";
import { Offer } from "./features/hr/Offer";
import { Openings } from "./features/recruiter/Openings";
import { Tickets } from "./features/support/Tickets";
import { Administration } from "./features/admin/Administration";
import { Schedule } from "./features/interviewer/Schedule";
import { Dashboard } from "./features/candidate/Dashboard";
import { api } from "./client";
import { Assistant } from "./forms";
import React, { useState } from "react";
import { Field, Form, Item, fmt, time, ago, Icon } from "./ui";
import {
  Plus,
  ChevronRight,
  CalendarDays,
  ArrowRight,
  LayoutList,
  Columns3,
  RefreshCw,
  Check,
  Clock3,
  Sparkles,
} from "lucide-react";
const actions: Item = {
  Review: {
    Recruiter: [
      "Assessment",
      "Scheduling",
      "Clarification",
      "Hold",
      "Declined",
    ],
  },
  Hold: { Recruiter: ["Review", "Declined"] },
  Assessment: { Candidate: ["Assessment review"] },
  "Assessment review": { Recruiter: ["Scheduling", "Declined"] },
  Clarification: { Candidate: ["Review"] },
  Scheduling: { Candidate: ["Interview"] },
  Interview: {
    Candidate: ["Scheduling"],
    Interviewer: ["Decision", "Scheduling"],
    Recruiter: ["Scheduling"],
  },
  Decision: { Manager: ["Offer draft", "Hold", "Scheduling", "Declined"] },
  "Offer draft": { HR: ["Offer approval"] },
  "Offer approval": { Manager: ["Offer", "Offer draft"] },
  Offer: { Candidate: ["Verification", "Offer draft", "Offer declined"] },
  Verification: { HR: ["Joining"] },
  Joining: { HR: ["Joined"] },
};
const labels: Item = {
  Assessment: "Send assessment",
  Scheduling: "Invite to interview",
  Clarification: "Request clarification",
  Hold: "Put on hold",
  Declined: "Decline application",
  Review: "Return to review",
  "Assessment review": "Submit assessment",
  Interview: "Book interview",
  Decision: "Submit feedback",
  "Offer draft": "Request offer",
  "Offer approval": "Submit for approval",
  Offer: "Approve and issue",
  "Offer declined": "Decline offer",
  Verification: "Accept offer",
  Joining: "Confirm verification",
  Joined: "Complete joining",
  Withdrawn: "Withdraw",
};
const publicStage: Item = {
  "Offer draft": "Decision in progress",
  "Offer approval": "Decision in progress",
  Decision: "Decision in progress",
  Review: "Under review",
  Scheduling: "Choose a slot",
  "Assessment review": "Assessment submitted",
  Verification: "Offer accepted",
  Joining: "Preparing to join",
};
const guidance: Item = {
  Review: "Your application is with the recruiter.",
  Assessment: "Complete the written exercise below.",
  "Assessment review": "Your response is with the recruiter.",
  Scheduling: "Choose an available time for your interview.",
  Interview: "Check your appointment below. You can reschedule if needed.",
  Clarification: "Reply to the recruiter’s request below.",
  Offer: "Review your simulated offer and choose a response.",
  Verification: "HR will review the simulated checks. No documents are needed.",
  Joining: "Your checks are complete. HR will confirm your joining details.",
  Joined: "Welcome aboard. Your demo employee record is ready.",
  Hold: "Your application is on hold for review.",
  Declined: "The hiring team has decided not to move forward.",
  Withdrawn: "You withdrew this application.",
};
function status(a: Item, c: boolean) {
  return c ? publicStage[a.stage] || a.stage : a.stage;
}
export function Workspace(ctx: any) {
  const { s, page, isC, r, act, open, go, load, toast } = ctx;
  const [query, set] = useState(""),
    [stage, filter] = useState(""),
    [board, view] = useState(false);
  const job = (a: Item) => s.jobs.find((j: Item) => j.id === a.job);
  const overview = page === "Overview",
    canHire = ["Manager", "Recruiter"].includes(r);
  const apps = s.apps.filter(
    (a: Item) =>
      [job(a)?.title, a.profile.name, a.id]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (!stage || status(a, isC) === stage),
  );
  const reminders = apps
    .filter((a: Item) =>
      ["Scheduling", "Clarification", "Assessment", "Interview"].includes(
        a.stage,
      ),
    )
    .slice(0, 50);
  const assigned = s.apps.filter((a: Item) => actions[a.stage]?.[r]);
  function row(a: Item) {
    return (
      <button
        key={a.id}
        className="item row"
        onClick={() => open("Application", a)}
      >
        <Icon cat={job(a)?.category} />
        <div className="grow">
          <b>{isC ? job(a)?.title : a.profile.name}</b>
          <small>
            {isC ? job(a)?.city : job(a)?.title} · {a.id}
          </small>
        </div>
        <span className="badge">{status(a, isC)}</span>
        <ChevronRight size={16} />
      </button>
    );
  }
  const stages = Array.from(
    new Set<string>(s.apps.map((a: Item) => status(a, isC))),
  );
  const title =
    overview || page === "Dashboard"
      ? "Welcome, " + s.profile.name.split(" ")[0]
      : page;
  return (
    <div className="shell workspace stack">
      <div className="row wrap workspaceHead">
        <div className="grow">
          <small>
            {r === "Manager"
              ? "Hiring manager"
              : r === "Admin"
                ? "Administrator"
                : r}{" "}
            portal
          </small>
          <h1>{title}</h1>
        </div>
        <button
          className="secondary"
          aria-label="Refresh"
          onClick={() => load().then(() => toast("Workspace refreshed"))}
        >
          <RefreshCw size={17} />
        </button>
        {page === "Openings" && r === "Recruiter" && (
          <button className="secondary" onClick={() => open("Import openings")}>
            Import CSV
          </button>
        )}
        {canHire && ["Overview", "Openings"].includes(page) && (
          <button className="primary" onClick={() => open("New opening")}>
            <Plus size={17} />
            New opening
          </button>
        )}
        {page === "Hiring drives" && !isC && (
          <button className="primary" onClick={() => open("New drive")}>
            New drive
          </button>
        )}
      </div>
      <Dashboard {...ctx} actions={actions} row={row} />
      <Schedule r={r} apps={apps} />
      {r === "Support" && (
        <div className="stats">
          {["Open", "Resolved", "Total"].map((t) => (
            <div key={t} className="panel">
              <small>{t} tickets</small>
              <h1>
                {
                  s.tickets.filter((x: Item) => t === "Total" || x.status === t)
                    .length
                }
              </h1>
            </div>
          ))}
        </div>
      )}
      {overview && (
        <>
          <div className="stats">
            {Object.entries(
              r === "Admin"
                ? {
                    "Open roles": s.jobs.filter(
                      (j: Item) => j.status === "Open",
                    ).length,
                    Applications: Object.values<number>(s.metrics).reduce(
                      (a, b) => a + b,
                      0,
                    ),
                    "Audit events": s.audit.length,
                  }
                : r === "Manager"
                  ? approvals(s, r)
                  : r === "HR"
                    ? {
                        "Offers to draft": s.apps.filter(
                          (a: Item) => a.stage === "Offer draft",
                        ).length,
                        Verification: s.apps.filter(
                          (a: Item) => a.stage === "Verification",
                        ).length,
                        Joining: s.apps.filter(
                          (a: Item) => a.stage === "Joining",
                        ).length,
                      }
                    : {
                        "Assigned actions": assigned.length,
                        Applications: s.apps.length,
                        "Open roles": s.jobs.filter(
                          (j: Item) => j.status === "Open",
                        ).length,
                      },
            ).map(([k, v]: any) => (
              <div key={k} className="panel">
                <small>{k}</small>
                <h1>{v}</h1>
              </div>
            ))}
          </div>
          {r !== "Admin" && (
            <>
              <h2>Needs your attention</h2>
              <div className="panel">
                {canHire &&
                  s.jobs
                    .filter(
                      (j: Item) => j.status === "Pending" && j.owner !== r,
                    )
                    .map((j: Item) => (
                      <button
                        key={j.id}
                        className="item row"
                        onClick={() => open("Job details", j)}
                      >
                        Approval needed · {j.title}
                        <ChevronRight />
                      </button>
                    ))}
                {assigned.map(row)}
                {!assigned.length && <p>No pending application tasks.</p>}
              </div>
            </>
          )}
          <h2>Application pipeline</h2>
          <div className="panel stack">
            {Object.entries<number>(
              r === "Admin"
                ? s.metrics
                : Object.fromEntries(
                    stages.map((k) => [
                      k,
                      s.apps.filter((a: Item) => a.stage === k).length,
                    ]),
                  ),
            ).map(([k, v]) => (
              <div className="row" key={k}>
                <b className="barlabel">{k}</b>
                <progress
                  max={
                    r === "Admin"
                      ? Object.values<number>(s.metrics).reduce(
                          (a, b) => a + b,
                          0,
                        )
                      : s.apps.length
                  }
                  value={v}
                />
                {v}
              </div>
            ))}
          </div>
          <h2>Hiring team</h2>
          <div className="stats">
            {s.team.map((x: Item) => (
              <div className="panel" key={x.role}>
                <b>{x.name}</b>
                <small>{x.role}</small>
              </div>
            ))}
          </div>
        </>
      )}
      {page === "Hiring drives" && (
        <div className="stats">
          {s.drives.map((d: Item) => (
            <div className="panel stack" key={d.id}>
              <CalendarDays />
              <h2>{d.title}</h2>
              <p>
                {d.year} · {d.qualification}
              </p>
              <small>Closes {fmt(d.deadline)}</small>
              <button
                className="secondary"
                onClick={() => open("Hiring drive", d)}
              >
                View drive <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
      <Openings {...ctx} query={query} set={set} />
      {[
        "My applications",
        "Pipeline",
        "Interviews",
        "Offers & joining",
      ].includes(page) && (
        <>
          <div className="row wrap tools">
            <input
              placeholder="Search by name, role or reference"
              value={query}
              onChange={(e) => set(e.target.value)}
            />
            <select
              aria-label="Filter stage"
              value={stage}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All stages</option>
              {stages.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            {r === "Recruiter" && !!reminders.length && (
              <button
                className="secondary"
                onClick={() => open("Send reminders", reminders)}
              >
                Remind ({reminders.length})
              </button>
            )}
            {!isC && (
              <button className="secondary" onClick={() => view(!board)}>
                {board ? <LayoutList /> : <Columns3 />}
                {board ? "List" : "Board"}
              </button>
            )}
          </div>
          {board ? (
            <div className="board">
              {stages
                .filter((k) => !stage || stage === k)
                .map((k) => (
                  <section key={k}>
                    <h3>{k}</h3>
                    {apps.filter((a: Item) => a.stage === k).map(row)}
                  </section>
                ))}
            </div>
          ) : (
            <div className="panel">
              {apps.map(row)}
              {!apps.length && (
                <div className="empty">
                  <h2>No applications here yet</h2>
                  {isC && (
                    <button className="link" onClick={() => go("Explore jobs")}>
                      Explore jobs →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          {isC && s.drafts.length > 0 && (
            <>
              <h2>Saved drafts</h2>
              <div className="panel">
                {s.drafts.map((d: Item) => {
                  let j = s.jobs.find((j: Item) => j.id === d.id);
                  return (
                    <button
                      key={d.id}
                      className="item row"
                      disabled={!j}
                      onClick={() => open("Apply for role", j)}
                    >
                      {j?.title || "Opening unavailable"}
                      <span className="grow" /> Resume <ArrowRight />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
      <Administration {...ctx} />
      <Tickets {...ctx} />
    </div>
  );
}
export function NewJob({ s, act, item = {}, setErr }: any) {
  return (
    <Form
      label="Request approval"
      send={(f: Item) => act("newJob", {}, f, "Sent for approval")}
    >
      <Field name="title" label="Job title" value={item.title} />
      <div className="pair">
        <Field
          name="category"
          label="Category"
          options={s.categories}
          value={item.category}
        />
        <Field
          name="city"
          label="Location"
          options={s.cities}
          value={item.city}
        />
        <Field
          name="mode"
          label="Work mode"
          options={["Hybrid", "On-site", "Remote"]}
          value={item.mode}
        />
        <Field
          name="employment"
          label="Type"
          options={["Full-time", "Internship"]}
          value={item.employment}
        />
        <Field
          name="program"
          label="Program"
          options={[
            "Professional",
            "Graduate",
            "Internship",
            "Returnship",
            "Research",
          ]}
          value={item.program}
        />
        <Field name="seats" label="Positions" type="number" min="1" value={1} />
        <Field
          name="years"
          label="Minimum years"
          type="number"
          min="0"
          value={item.years ?? 0}
        />
        <Field
          name="maximum"
          label="Maximum years"
          type="number"
          value={item.maximum ?? 5}
        />
      </div>
      <Field
        name="days"
        label="Days open"
        type="number"
        min="1"
        max="365"
        value="30"
      />
      <Field name="skills" label="Skills" value={item.skills} />
      <Field
        name="description"
        label="Job description"
        type="area"
        value={item.description}
      />
      {s.settings.ai && (
        <button
          className="link"
          type="button"
          onClick={async (e) => {
            let form = e.currentTarget.form!;
            if (
              !form.querySelector<HTMLInputElement>("[name=title]")!.value ||
              !form.skills.value
            ) {
              setErr("Enter a title and skills first");
              return;
            }
            try {
              let res = await api("assist", {
                action: "Listing",
                fields: {
                  text:
                    form.querySelector<HTMLInputElement>("[name=title]")!
                      .value +
                    "\n" +
                    form.skills.value,
                },
              });
              form.description.value = res.body;
            } catch (e: any) {
              setErr(e.message);
            }
          }}
        >
          <Sparkles size={16} />
          Draft from title and skills
        </button>
      )}
    </Form>
  );
}
export function Drive({ d, s, isC, act, open }: any) {
  const [year, set] = useState(""),
    [degree, pick] = useState("");
  const applied = d.submitted,
    registered = d.registered,
    job = s.jobs.find((j: Item) => j.id === d.job);
  return (
    <>
      <h2>{d.title}</h2>
      <p>
        {d.qualification} · Class of {d.year}
      </p>
      <p>
        {d.registeredCount} of {d.capacity} registered · {d.submittedCount}{" "}
        applied
      </p>
      {isC && (
        <>
          <div className="block stack">
            <b>Check the published criteria</b>
            <Field
              label="Graduation year"
              type="number"
              change={(e: any) => set(e.target.value)}
            />
            <Field
              label="Qualification"
              options={["Choose", d.qualification, "Other"]}
              change={(e: any) => pick(e.target.value)}
            />
            {year && degree && (
              <p>
                {Number(year) === d.year && degree === d.qualification
                  ? "Your entries match these criteria."
                  : "Criteria not confirmed. Contact support for guidance."}
              </p>
            )}
          </div>
          <small>
            Registration and application are separate steps. Apply by{" "}
            {fmt(d.deadline)}.
          </small>
          <button
            disabled={registered}
            className="primary"
            onClick={() => act("register", d, {}, "Registered", true)}
          >
            {registered ? "✓ Registered" : "1. Register"}
          </button>
          <button
            disabled={!registered || applied || !job}
            className="secondary"
            onClick={() => open("Apply for role", job, { drive: d })}
          >
            {applied ? "✓ Applied" : "2. Apply for drive"}
          </button>
        </>
      )}
    </>
  );
}
export function Case({ s, r, isC, a, act, open }: any) {
  const j = s.jobs.find((j: Item) => j.id === a.job);
  const [target, set] = useState(""),
    [thread, tab] = useState("Messages");
  const options = actions[a.stage]?.[r] || [];
  function label(t: string) {
    return t === "Scheduling" && a.stage === "Interview"
      ? "Reschedule"
      : t === "Offer draft" && a.stage === "Offer"
        ? "Request revision"
        : t === "Offer draft" && a.stage === "Offer approval"
          ? "Return to HR"
          : t === "Review" && isC
            ? "Reply"
            : labels[t];
  }
  return (
    <>
      <div>
        <small>{a.id}</small>
        <h2>{j?.title}</h2>
      </div>
      <div className="block">
        <span className="badge">{status(a, isC)}</span>
        <p>
          {isC
            ? guidance[a.stage] || "We’ll share updates in this timeline."
            : a.owner && actions[a.stage]
              ? a.owner + " · Review by " + fmt(a.due)
              : ""}
        </p>
        {a.stage === "Interview" && (
          <b>Demo video interview · {time(a.slot)} (local time)</b>
        )}
        {a.stage === "Interview" && (
          <p>
            <a href={"/api/" + r.toLowerCase() + "/calendar/" + a.id}>
              Add to calendar · 15-minute reminder
            </a>
          </p>
        )}
        {a.employee && <b>{a.employee}</b>}
      </div>
      {!isC && (
        <>
          <h3>{a.profile.name}</h3>
          <p>
            {a.profile.email} · {a.profile.years} years
          </p>
          <p>{a.profile.skills}</p>
          <p>{a.profile.bio}</p>
          {a.answers && <p>Assessment response · {a.answers}</p>}
          {a.feedback && <p>Interview feedback · {a.feedback}</p>}
          {a.decision && <p>Internal decision · {a.decision}</p>}
        </>
      )}
      {s.settings.ai && ["Recruiter", "Interviewer"].includes(r) && (
        <details>
          <summary>Prepare interview questions</summary>
          <Assistant
            s={s}
            isC={false}
            initial="Interview kit"
            context={j.title + " · " + j.skills}
          />
        </details>
      )}
      <Offer a={a} r={r} s={s} isC={isC} act={act} />
      {a.stage === "Clarification" && <p>{a.history.at(-1).note}</p>}
      {!target ? (
        <div className="row wrap">
          {options.map((t: string, i: number) => (
            <button
              className={i ? "secondary" : "primary"}
              key={t}
              onClick={() => set(t)}
            >
              {label(t)}
            </button>
          ))}
          {isC && actions[a.stage] && (
            <button className="link danger" onClick={() => set("Withdrawn")}>
              Withdraw
            </button>
          )}
        </div>
      ) : (
        <div className="panel">
          <Form
            label={"Confirm · " + label(target)}
            extra={
              <button type="button" onClick={() => set("")}>
                Cancel
              </button>
            }
            send={async (f: Item) => {
              if (
                await act(
                  "transition",
                  a,
                  { ...f, stage: target },
                  "Application updated",
                  true,
                )
              )
                set("");
            }}
          >
            <h3>{label(target)}</h3>
            {target === "Interview" && (
              <Field
                label="Interview time (local)"
                name="slot"
                options={Array.from({ length: 8 }, (_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() + 1 + Math.floor(i / 2));
                  d.setHours(i % 2 ? 15 : 10, 0, 0, 0);
                  return {
                    label: time(d.toISOString()),
                    value: d.toISOString(),
                  };
                })}
              />
            )}
            {target === "Decision" && (
              <Field
                name="feedback"
                label="Evidence, problem-solving approach and follow-ups"
                type="area"
              />
            )}
            {target === "Assessment review" && (
              <Field
                name="answers"
                label="Exercise · Describe a relevant project, its main constraint and how you tested your approach."
                type="area"
              />
            )}
            {target === "Review" && isC && (
              <Field name="body" label="Your clarification" type="area" />
            )}
            {target === "Offer approval" && (
              <Field
                name="terms"
                label="Simulated terms, start date and location"
                type="area"
                value={a.offer?.terms}
              />
            )}
            {["Offer", "Declined", "Hold", "Offer draft"].includes(target) && (
              <Field
                name="reason"
                label={isC ? "Requested changes" : "Internal decision reason"}
                type="area"
              />
            )}
            {target === "Verification" && (
              <Field
                name="consent"
                label="I accept the current simulated offer and consent to the demo verification step."
                type="checkbox"
              />
            )}
            {target === "Joining" && (
              <Field
                name="verification"
                label="Simulated verification reference"
              />
            )}
            {target === "Withdrawn" && (
              <p>
                This ends this application and cancels any pending interview.
                This cannot be undone.
              </p>
            )}
            {!isC && (
              <Field
                name="note"
                label={
                  target === "Clarification"
                    ? "What should the candidate clarify?"
                    : "Candidate-visible message (optional)"
                }
                optional={target !== "Clarification"}
              />
            )}
          </Form>
        </div>
      )}
      {a.history && (
        <>
          <h3>Timeline</h3>
          {[...a.history].reverse().map((e: Item, i: number) => (
            <div className="row timeline" key={i}>
              <Check size={16} />
              <div className="grow">
                <b>{status(e, isC)}</b>
                {e.note && <small>{e.note}</small>}
              </div>
              <small>{time(e.at)}</small>
            </div>
          ))}
        </>
      )}
      {(a.messages || a.notes) && r !== "Interviewer" && (
        <>
          <div className="row">
            {["Messages", "Internal notes"]
              .filter((t) => (t === "Messages" ? r !== "Manager" : !isC))
              .map((t) => (
                <button
                  key={t}
                  className={"pill " + (thread === t ? "selected" : "")}
                  onClick={() => tab(t)}
                >
                  {t}
                </button>
              ))}
          </div>
          {(() => {
            let notes = thread === "Internal notes" || r === "Manager";
            return (
              <>
                {(notes ? a.notes : a.messages).map((m: Item, i: number) => (
                  <div key={i} className="block">
                    <small>
                      {m.author} · {time(m.at)}
                    </small>
                    <p>{m.body}</p>
                  </div>
                ))}
                <Form
                  label={notes ? "Add note" : "Send message"}
                  send={async (f: Item, form: HTMLFormElement) => {
                    if (
                      await act(notes ? "note" : "message", a, f, "Saved", true)
                    )
                      form.reset();
                  }}
                >
                  <Field
                    name="body"
                    label={
                      notes
                        ? "Private hiring team note"
                        : "Message to " + (isC ? "hiring team" : "candidate")
                    }
                    type="area"
                  />
                </Form>
              </>
            );
          })()}
        </>
      )}
    </>
  );
}
