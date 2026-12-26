import { api } from "./client";
import { useState, useRef, useEffect } from "react";
import { Item, Field, Form, fields } from "./ui";
import { Sparkles, Upload, ArrowLeft } from "lucide-react";
export function Assistant({ s, isC, initial, context, open }: any) {
  const [task, set] = useState(initial || (isC ? "Coach" : "Listing")),
    [text, input] = useState(context || ""),
    [reply, show] = useState<Item>(),
    [busy, wait] = useState(false);
  const hints: Item = {
    "Review copy": "Paste a sample job description",
    Clarify: "Role and required skills",
    Project: "Python and SQL",
    Debrief: "Paste fictional notes",
    Coach: "What jobs use Python?",
    Listing: "Cloud Engineer\nAWS, Linux",
    Practice: "UX Designer",
    Learning: "Cloud architecture",
    "Interview kit": "Senior Software Engineer",
    Summary: "Paste fictional project details",
    Message: "Please confirm your interview slot.",
  };
  return (
    <>
      <p>
        {s.model
          ? "Configured AI gateway · Only use fictional, non-sensitive information."
          : "Local guide · Try the built-in keyword search and writing templates. Live AI is off."}
      </p>
      <div className="row wrap">
        {(isC
          ? ["Coach", "Practice", "Learning", "Project"]
          : [
              "Listing",
              "Review copy",
              "Interview kit",
              "Clarify",
              "Message",
              "Summary",
              "Debrief",
              "Coach",
            ]
        ).map((t) => (
          <button
            key={t}
            className={t === task ? "pill selected" : "pill"}
            onClick={() => {
              set(t);
              input(context || "");
              show(undefined);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {task === "Practice" && (
        <small>
          Enter the role on line one. Add your answer below to practice a
          follow-up. Nothing is shared with recruiters.
        </small>
      )}
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          wait(true);
          try {
            show(
              await api("assist", {
                action: task,
                fields: { text: text || hints[task] },
              }),
            );
          } catch (e: any) {
            show({ body: e.message });
          } finally {
            wait(false);
          }
        }}
      >
        <textarea
          placeholder={hints[task]}
          aria-label="Your question"
          value={text}
          onChange={(e) => input(e.target.value)}
          rows={4}
        />
        <button disabled={busy} className="primary">
          <Sparkles size={17} />
          {busy
            ? "Working…"
            : task === "Coach"
              ? "Ask assistant"
              : "Generate draft"}
        </button>
      </form>
      {reply && (
        <div className="block">
          <small>{reply.mode}</small>
          <p>{reply.body}</p>
          {reply.source &&
            (reply.url ? (
              <a href={reply.url} target="_blank" rel="noreferrer">
                {reply.source} ↗
              </a>
            ) : (
              <small>Source · {reply.source}</small>
            ))}
          {open &&
            reply.refs?.map((id: string) => {
              let j = s.jobs.find((j: Item) => j.id === id);
              return (
                j && (
                  <button
                    className="item row"
                    key={id}
                    onClick={() => open("Job details", j)}
                  >
                    {j.title} · {j.city} ↗
                  </button>
                )
              );
            })}
        </div>
      )}
    </>
  );
}
function Contact({ v }: any) {
  return (
    <>
      <div className="pair">
        <Field name="name" label="Full name" value={v.name} />
        <Field
          name="email"
          type="email"
          label="Email address"
          value={v.email}
        />
      </div>
      <div className="pair">
        <Field name="city" label="Current city" value={v.city} />
        <Field
          name="years"
          label="Years of experience"
          type="number"
          min="0"
          max="60"
          value={v.years}
        />
      </div>
      <Field
        name="skills"
        label="Skills, separated by commas"
        value={v.skills}
      />
      <Field
        name="bio"
        label="Projects and experience (optional)"
        value={v.bio}
        type="area"
        optional
      />
    </>
  );
}
export function Profile({ p, s, isC, act, toast, setErr }: any) {
  const [values, set] = useState(p);
  return (
    <>
      {isC && (
        <>
          <label className="block file">
            <Upload size={16} /> Import résumé{" "}
            <small>
              Fictional PDF, DOCX or TXT · 2 MB max. Extracted locally. Review
              before saving.
            </small>
            <input
              type="file"
              accept=".txt,.pdf,.docx"
              onChange={async (e) => {
                let file = e.target.files?.[0];
                if (!file) return;
                let body = new FormData();
                body.append("file", file);
                try {
                  let data = await api("extract", body);
                  set({
                    ...values,
                    ...Object.fromEntries(
                      Object.entries(data).filter(([, v]) => v),
                    ),
                  });
                  toast("Review extracted fields below");
                } catch (e: any) {
                  setErr(e.message);
                }
              }}
            />
          </label>
          <button
            className="link"
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob(
                  [
                    JSON.stringify(
                      { profile: p, applications: s.apps, drafts: s.drafts },
                      null,
                      2,
                    ),
                  ],
                  { type: "application/json" },
                ),
              );
              const a = document.createElement("a");
              a.href = url;
              a.download = "careers-export.json";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export my profile and applications
          </button>
        </>
      )}
      <Form
        key={JSON.stringify(values)}
        send={(f: Item) => act("profile", p, f, "Profile saved")}
      >
        <Field
          name="title"
          label="Professional headline"
          value={values.title}
        />
        <Contact v={values} />
        <Field
          name="availability"
          label="Availability and time zone"
          value={values.availability}
          optional
        />
        {isC && (
          <>
            <Field
              name="alerts"
              label="Alert me to openings matching saved searches"
              type="checkbox"
              value={p.alerts}
              optional
            />
            <Field
              name="pool"
              label="Allow future talent pool invitations"
              type="checkbox"
              value={p.pool}
              optional
            />
          </>
        )}
      </Form>
    </>
  );
}
export function Application({ s, p, act, j, open, drive }: any) {
  const draft = s.drafts.find((d: Item) => d.id === j.id);
  const [review, set] = useState<Item>();
  const [v, fill] = useState(draft || p);
  const [saved, setSaved] = useState("");
  const timer = useRef<any>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  function schedule(form: HTMLFormElement) {
    clearTimeout(timer.current);
    const values = fields(form);
    setSaved("Saving…");
    timer.current = setTimeout(async () => {
      const result = await act(
        "draft",
        draft || { id: j.id },
        values,
        "",
        true,
      );
      setSaved(result ? "Draft saved" : "Not saved. Retry before leaving.");
    }, 1300);
  }
  return (
    <>
      <h3>
        {j.title} · {j.city}
      </h3>
      {review ? (
        <>
          <h4>Review your application</h4>
          <div className="block">
            <b>{review.name}</b>
            <p>
              {review.email} · {review.city}
            </p>
            <p>
              {review.years} years · {review.skills}
            </p>
            <p>{review.bio}</p>
          </div>
          <Form
            label="Submit application"
            extra={
              <button
                className="secondary"
                type="button"
                onClick={() => set(undefined)}
              >
                Edit
              </button>
            }
            send={async (f: Item) => {
              const result = await act(
                drive ? "driveApply" : "submit",
                drive || j,
                { ...review, ...f },
                "Application submitted",
              );
              if (result)
                open(
                  "Application",
                  result.s.apps.find((a: Item) => a.id === result.id),
                );
            }}
          >
            <Field
              type="checkbox"
              name="confirm"
              label="I confirm these details and agree to share this snapshot with the demo hiring team."
            />
          </Form>
        </>
      ) : (
        <>
          <small>
            Step 1 of 2 · Use fictional information. You can review before
            submitting.
          </small>
          <Form
            change={schedule}
            label="Review application"
            send={(f: Item) => {
              clearTimeout(timer.current);
              set(f);
              fill(f);
            }}
            extra={
              <button
                type="button"
                className="secondary"
                onClick={(e) =>
                  act(
                    "draft",
                    draft || { id: j.id },
                    fields(e.currentTarget.form!),
                    "Draft saved",
                  )
                }
              >
                Save draft
              </button>
            }
          >
            <Contact v={v} />
            <small aria-live="polite">{saved}</small>
          </Form>
        </>
      )}
    </>
  );
}
