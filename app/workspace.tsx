"use client";
import { api } from "./client";

import React, { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bookmark,
  Bot,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  LayoutGrid,
  List,
  MapPin,
  Search,
  Sparkles,
  UserRound,
  CircleHelp,
  Menu,
  X,
  GitCompareArrows,
  Users,
  Building2,
  Clock3,
} from "lucide-react";
import { portals } from "./portals/config";
import { Explore } from "./features/public/Explore";
import { Import } from "./import";
import { Art, Logo } from "./art";
import {
  Card,
  Group,
  Modal,
  Item,
  Field,
  Form,
  fields,
  Meta,
  Icon,
  fmt,
  time,
  ago,
} from "./ui";
import { Workspace, Case, Drive, NewJob } from "./work";
import { Assistant, Profile, Application } from "./forms";
const navigation: Item = {
  Candidate: [
    "Dashboard",
    "Explore jobs",
    "Hiring drives",
    "My applications",
    "Saved jobs",
  ],
  Recruiter: ["Overview", "Openings", "Pipeline", "Hiring drives"],
  Manager: ["Overview", "Openings", "Pipeline"],
  HR: ["Overview", "Offers & joining"],
  Interviewer: ["Interviews"],
  Admin: ["Overview", "Settings", "Hiring drives", "Audit log"],
  Support: ["Support"],
};
export default function Portal({ slug }: { slug: string }) {
  const guest = slug === "public";
  const candidateLink = (job?: string) =>
    "/candidate" + (job ? "?job=" + encodeURIComponent(job) : "");
  const [state, setState] = useState<Item>(),
    [tab, setTab] = useState(""),
    [modal, setModal] = useState<Item>(),
    [menu, setMenu] = useState(""),
    [notice, setNotice] = useState(""),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const toast = (s: string) => {
    setNotice(s);
    setTimeout(() => setNotice((v) => (v === s ? "" : v)), 3200);
  };
  async function load() {
    try {
      let s = guest
        ? {
            ...(await api("jobs")),
            role: "Candidate",
            profile: { name: "Guest", skills: "", saved: [], searches: [] },
            apps: [],
            drafts: [],
            settings: {},
            notifications: [],
            guest: true,
          }
        : await api("state");
      if (slug === "support") {
        try {
          s.tickets = await api("tickets");
        } catch {
          s.supportUnavailable = true;
        }
      }
      setState(s);
      return s;
    } catch (e: any) {
      setErr(e.message);
    }
  }
  useEffect(() => {
    load().then((s) => {
      const id = new URLSearchParams(window.location.search).get("job");
      const j = s?.jobs.find((j: Item) => j.id === id && j.status === "Open");
      if (j && s.role === "Candidate") open("Job details", j);
    });
    const close = () => setMenu("");
    const resume = () => {
      if (!guest && !lock.current && !document.querySelector("dialog[open]"))
        load();
    };
    const restore = (ev: PageTransitionEvent) => {
      if (ev.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", restore);
    window.addEventListener("focus", resume);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("click", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("focus", resume);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  const open = (name = "", item?: any, extra?: any) => {
    if (!name && window.location.search.includes("job="))
      window.history.replaceState(null, "", window.location.pathname);
    setErr("");
    setMenu("");
    if (name === "Help & support") {
      api("tickets")
        .then((tickets) =>
          setState(
            (prev) => prev && { ...prev, tickets, supportUnavailable: false },
          ),
        )
        .catch(() =>
          setState((prev) => prev && { ...prev, supportUnavailable: true }),
        );
    }
    setModal(name ? { name, item, ...extra } : undefined);
  };
  const go = (t: string) => {
    open();
    setTab(t);
    window.scrollTo(0, 0);
  };
  async function run(fn: any) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setErr("");
    try {
      return await fn();
    } catch (e: any) {
      setErr(e.message);
      await load();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const logout = () =>
    run(async () => {
      await api("logout", {});
      window.location.replace("/" + slug + "/login");
    });
  async function act(
    action: string,
    obj: Item = {},
    f: Item = {},
    msg = "Changes saved",
    keep = false,
  ) {
    return run(async () => {
      if (guest) {
        window.location.assign(
          candidateLink(action === "save" ? obj.id : undefined),
        );
        return;
      }
      let res = await api("action", {
        action,
        id: obj.id || "",
        version: obj.version,
        fields: f,
      });
      let s = await load();
      if (
        !keep ||
        (action === "transition" && !s.apps.some((a: Item) => a.id === obj.id))
      )
        open();
      if (msg) toast(msg);
      return { ...res, s };
    });
  }
  if (!state)
    return (
      <main className="loading">
        <Logo />
        {err ? (
          <>
            <p>{err}</p>
            <button onClick={load}>Retry</button>
          </>
        ) : (
          "Opening your workspace…"
        )}
      </main>
    );
  const s = state,
    r = s.role,
    p = s.profile,
    isC = r === "Candidate",
    nav = guest ? ["Explore jobs"] : navigation[r],
    page = tab || nav[0],
    name = modal?.name,
    item = modal?.item,
    j = s.jobs.find((x: Item) => x.id === item?.id),
    a = s.apps.find((x: Item) => x.id === item?.id);
  const save = (job: Item) =>
    act(
      "save",
      { id: job.id, version: p.version },
      {},
      p.saved.includes(job.id) ? "Removed from saved jobs" : "Job saved",
      true,
    );
  const appFor = (id: string) => s.apps.find((x: Item) => x.job === id);
  const ctx = {
    s,
    r,
    p,
    isC,
    act,
    open,
    go,
    toast,
    page,
    run,
    load,
    save,
    appFor,
    setErr,
  };
  const popup = (key: string) => (e: any) => {
    e.stopPropagation();
    setMenu(menu === key ? "" : key);
  };
  const navItems = nav.map((t: string) => (
    <button
      key={t}
      className={page === t ? "selected" : ""}
      onClick={() => go(t)}
    >
      {t}
    </button>
  ));
  const unread = s.notifications.filter((n: Item) => !n.read).length;
  const error = err && (
    <div role="alert" className="error">
      {err}
      <button onClick={() => setErr("")} aria-label="Dismiss error">
        <X size={16} />
      </button>
    </div>
  );
  return (
    <div className={"site " + (busy ? "busy" : "")}>
      <header>
        <div className="shell top row">
          <button className="brand row" onClick={() => go("")}>
            <Logo />
            <span>Careers</span>
          </button>
          {guest ? (
            <>
              <span className="grow" />
              <div className="row publicnav">
                <a href="/portals" className="link">
                  <LayoutGrid size={16} />
                  Portals
                </a>
                <a href="/candidate" className="primary">
                  Sign in
                </a>
              </div>
            </>
          ) : (
            <>
              <nav>{navItems}</nav>
              <span className="grow" />
              {s.settings.ai && (
                <button
                  className="ask"
                  aria-label="Career assistant"
                  onClick={() => open("Career assistant")}
                >
                  <Sparkles size={17} />
                  <span>{isC ? "Career AI" : "Assistant"}</span>
                </button>
              )}
              <button
                aria-label="Notifications"
                className="bare bell"
                onClick={() => open("Notifications")}
              >
                <Bell size={21} />
                {unread > 0 && <i />}
              </button>
              <div className="relative">
                <button
                  className="row avatarBtn"
                  onClick={popup("account")}
                  aria-label="Account menu"
                >
                  <span className="avatar">
                    {p.name
                      .split(" ")
                      .map((w: string) => w[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <ChevronDown size={15} />
                </button>
                {menu === "account" && (
                  <div className="popover account">
                    <strong>{p.name}</strong>
                    <small>{p.title}</small>
                    <button onClick={() => open("My profile")}>
                      <UserRound />
                      My profile
                    </button>
                    <button onClick={() => open("Help & support")}>
                      <CircleHelp />
                      Help & support
                    </button>
                    <button className="danger" onClick={logout}>
                      Sign out
                    </button>
                    <h5>Open another portal</h5>
                    {portals
                      .filter((x) => x.id !== slug)
                      .map((x) => (
                        <a
                          className="portalLink"
                          key={x.id}
                          href={"/" + x.id}
                          target="_blank"
                          rel="noopener"
                        >
                          {x.label}
                          <ArrowUpRight size={14} />
                        </a>
                      ))}
                  </div>
                )}
              </div>
              <button
                className="bare mobile"
                aria-label="Menu"
                onClick={popup("nav")}
              >
                <Menu />
              </button>
              {menu === "nav" && (
                <div className="popover mobileNav">{navItems}</div>
              )}
            </>
          )}
        </div>
      </header>
      {s.settings.notice && <div className="banner">{s.settings.notice}</div>}
      {!name && error}
      <main>
        {isC && (
          <Explore
            {...ctx}
            hidden={!["Explore jobs", "Saved jobs"].includes(page)}
          />
        )}
        {(!isC || !["Explore jobs", "Saved jobs"].includes(page)) && (
          <Workspace key={page + r} {...ctx} />
        )}
      </main>
      <footer className="shell row wrap">
        <span>Independent TCS Careers demo · Synthetic data only</span>
        <span className="grow" />
        {!guest && (
          <button onClick={() => open("Help & support")}>Help & support</button>
        )}
        <a className="link" href="/portals">
          <Users size={16} /> All portals
        </a>
      </footer>
      {name && (
        <Modal key={name + item?.id} title={name} close={() => open()}>
          {error}
          {name === "My profile" && <Profile {...ctx} />}
          {name === "Job details" && j && <Details {...ctx} j={j} />}
          {name === "Apply for role" && j && (
            <Application {...ctx} j={j} drive={modal?.drive} />
          )}
          {name === "Application" && a && <Case {...ctx} a={a} />}
          {name === "Hiring drive" && (
            <Drive {...ctx} d={s.drives.find((x: any) => x.id === item.id)} />
          )}
          {name === "Import openings" && <Import {...ctx} />}
          {name === "New opening" && <NewJob {...ctx} item={item} />}
          {name === "New drive" && (
            <Form
              label="Create drive"
              send={(f: Item) => act("newDrive", {}, f)}
            >
              <Field name="title" label="Drive title" />
              <Field
                name="job"
                label="Opening"
                options={s.jobs
                  .filter((j: Item) => j.status === "Open")
                  .map((j: Item) => ({
                    label: j.title + " · " + j.city,
                    value: j.id,
                  }))}
              />
              <Field name="qualification" label="Qualification" />
              <Field
                name="year"
                label="Graduation year"
                type="number"
                value={new Date().getFullYear()}
              />
              <Field
                name="capacity"
                label="Capacity"
                type="number"
                value="100"
              />
              <Field
                name="days"
                label="Registration window (days)"
                type="number"
                value="21"
              />
            </Form>
          )}
          {name === "Career assistant" && <Assistant {...ctx} />}
          {name === "Notifications" && (
            <>
              {!!unread && (
                <button
                  className="link"
                  onClick={() => act("read", {}, {}, "Marked as read", true)}
                >
                  Mark all as read
                </button>
              )}
              {s.notifications.length === 0 && (
                <p>
                  You’re caught up. New messages and status updates will appear
                  here.
                </p>
              )}
              {s.notifications.map((n: Item) => {
                let ref = s.apps.find((a: Item) => a.id === n.ref);
                return (
                  <button
                    key={n.id}
                    className="block"
                    disabled={!ref}
                    onClick={() => open("Application", ref)}
                  >
                    {!n.read && "● "}
                    {n.body}
                    <small>{time(n.at)}</small>
                  </button>
                );
              })}
            </>
          )}
          {name === "Send reminders" && (
            <Form
              label={"Confirm " + item.length + " reminders"}
              send={(f: Item) =>
                act(
                  "bulk",
                  {},
                  { ...f, ids: item.map((a: Item) => a.id).join(",") },
                  "Demo reminders queued",
                )
              }
            >
              <p>
                Review recipients before sending. This stays in the local
                workspace.
              </p>
              {item.map((a: Item) => (
                <div key={a.id} className="row">
                  <b>{a.profile.name}</b> · {a.id} · {a.stage}
                </div>
              ))}
              <Field
                name="body"
                label="Reminder"
                type="area"
                value="Please check your application timeline for upcoming tasks. Let us know if you need support."
              />
            </Form>
          )}
          {name === "Compare roles" && (
            <div className="compare">
              {item.map((j: Item) => (
                <section key={j.id}>
                  <Icon cat={j.category} />
                  <h3>{j.title}</h3>
                  <p>
                    {j.city} · {j.mode}
                  </p>
                  <p>
                    {j.years}–{j.maximum} years
                  </p>
                  <p>{j.skills}</p>
                  <p>Closes {fmt(j.deadline)}</p>
                  <button
                    className="link"
                    onClick={() => open("Job details", j)}
                  >
                    View job
                  </button>
                </section>
              ))}
            </div>
          )}
          {name === "Help & support" && (
            <>
              <p>
                This is a local simulation. Use fictional details only. TCS does
                not charge applicants.{" "}
                <a
                  href="https://www.tcs.com/careers/india/recruitment-fraud-alert"
                  target="_blank"
                  rel="noreferrer"
                >
                  Official fraud guidance ↗
                </a>
              </p>
              <Form
                label="Send to support"
                send={(f: Item) => act("ticket", {}, f, "Ticket created")}
              >
                <Field
                  name="subject"
                  label="Topic"
                  options={[
                    "Application help",
                    "Scheduling",
                    "Accessibility",
                    "Report fraud",
                    "Data export or deletion",
                    "Other",
                  ]}
                />
                <Field name="body" label="How can we help?" type="area" />
              </Form>
              {s.supportUnavailable && (
                <p role="alert">
                  Support is temporarily offline. Your applications are still
                  available.
                </p>
              )}
              {s.tickets.map((t: Item) => (
                <div className="block" key={t.id}>
                  <b>
                    {t.subject} · {t.status}
                  </b>
                  <p>{t.body}</p>
                  {t.reply}
                </div>
              ))}
            </>
          )}
          {notice && (
            <div role="status" className="toast">
              {notice}
            </div>
          )}
        </Modal>
      )}
      {!name && notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
    </div>
  );
}
function Details({ j, p, isC, appFor, save, open, r, act, s, toast }: any) {
  const share = async () => {
    const url = new URL(window.location.origin);
    url.searchParams.set("job", j.id);
    try {
      await navigator.clipboard.writeText(url.href);
      toast("Job link copied");
    } catch {
      window.prompt("Copy job link", url.href);
    }
  };
  const a = appFor(j.id),
    saved = p.saved.includes(j.id);
  const matches = j.skills.split(",").filter((x: string) =>
    p.skills
      .toLowerCase()
      .split(",")
      .map((s: string) => s.trim())
      .includes(x.trim().toLowerCase()),
  );
  return (
    <>
      <div className="row">
        <Icon cat={j.category} />
        <b>{j.category}</b>
        <span className="grow" />
        <small>Job ID {j.id}</small>
        {j.status === "Open" && (
          <button className="link" onClick={share}>
            Copy link
          </button>
        )}
      </div>
      <h2>{j.title}</h2>
      <Meta j={j} />
      <p>
        {j.employment} · {j.program} · Closes {fmt(j.deadline)}
      </p>
      <h3>About the role</h3>
      <p>{j.description}</p>
      <h3>Core skills</h3>
      <div className="tags">
        {j.skills.split(",").map((v: string, i: number) => (
          <span key={i}>{v}</span>
        ))}
      </div>
      {s.guest ? (
        <a className="primary" href={"/candidate?job=" + j.id}>
          Sign in to apply <ArrowRight size={16} />
        </a>
      ) : isC ? (
        <>
          <div className="block">
            <b>Your profile</b>
            <p>
              {matches.length
                ? "Skills in common: " + matches.join(", ")
                : "Add relevant skills to your profile to see overlap."}
            </p>
            {matches.length < j.skills.split(",").length && (
              <p>
                Not listed in your profile:{" "}
                {j.skills
                  .split(",")
                  .filter((x: string) => !matches.includes(x))
                  .join(", ")}
              </p>
            )}
            <button className="link" onClick={() => open("My profile")}>
              Edit profile
            </button>
          </div>
          {s.settings.ai && (
            <details>
              <summary>Practice for this role</summary>
              <Assistant
                s={s}
                isC={isC}
                initial="Practice"
                context={j.title + " · " + j.skills}
              />
            </details>
          )}
          <small>Simulation only. Never pay to apply for a role.</small>
          <div className="row wrap">
            <button
              className="primary"
              onClick={() =>
                a ? open("Application", a) : open("Apply for role", j)
              }
            >
              {a
                ? "View application"
                : s.drafts.some((x: Item) => x.id === j.id)
                  ? "Resume draft"
                  : "Apply now"}
              <ArrowRight size={17} />
            </button>
            <button className="secondary" onClick={() => save(j)}>
              <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
              {saved ? "Saved" : "Save job"}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            {j.seats} available seats · {j.status} · {j.owner}
          </p>
          <div className="row wrap">
            {(j.status === "Pending" && j.owner !== r
              ? ["publish", "return"]
              : j.status === "Open"
                ? ["pause", "close"]
                : ["Paused", "Closed"].includes(j.status)
                  ? ["reopen"]
                  : []
            ).map((k) => (
              <button
                className="primary capitalize"
                key={k}
                onClick={() => act(k, j)}
              >
                {k}
              </button>
            ))}
            <button
              className="secondary"
              onClick={() => open("New opening", j)}
            >
              Clone opening
            </button>
          </div>
        </>
      )}
    </>
  );
}
