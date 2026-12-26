import { useEffect, useRef, useState } from "react";
import {
  X,
  CodeXml,
  PenTool,
  Database,
  Cloud,
  ShieldCheck,
  ChartNoAxesCombined,
  ChevronDown,
  Bookmark,
  ArrowUpRight,
  MapPin,
  BriefcaseBusiness,
  Clock3,
  Building2,
  ChevronUp,
  Check,
} from "lucide-react";
export type Item = Record<string, any>;
export const fmt = (s: string) =>
  s
    ? new Date(s).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
export const time = (s: string) =>
  s
    ? new Date(s).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";
export const ago = (s: string) => {
  let h = Math.floor((Date.now() - Date.parse(s)) / 3600000);
  return h < 1
    ? "Just now"
    : h < 24
      ? h + "h ago"
      : Math.floor(h / 24) + "d ago";
};
export function Group({ title, children }: any) {
  let [open, set] = useState(true);
  return (
    <section className="group">
      <button aria-expanded={open} onClick={() => set(!open)}>
        {title}
        {open ? <ChevronUp /> : <ChevronDown />}
      </button>
      {open && children}
    </section>
  );
}
export function Icon({ cat }: { cat: string }) {
  const I: any =
    (
      {
        Engineering: CodeXml,
        Design: PenTool,
        "Data & AI": Database,
        Security: ShieldCheck,
        Cloud,
        Consulting: ChartNoAxesCombined,
      } as any
    )[cat] || Building2;
  return (
    <span className="tile" data-type={cat}>
      <I size={22} />
    </span>
  );
}
export function Card({ j, saved, save, view, comp, compare, applied }: any) {
  return (
    <article className="job">
      <div className="row">
        <Icon cat={j.category} />
        <b className="category">{j.category}</b>
        <span className="grow" />
        {comp && (
          <button className="small" onClick={comp}>
            {compare ? "✓ Added" : "+ Compare"}
          </button>
        )}
        <button
          className={"bare " + (saved ? "active" : "")}
          aria-label={saved ? "Unsave " + j.title : "Save " + j.title}
          aria-pressed={saved}
          onClick={save}
        >
          <Bookmark fill={saved ? "currentColor" : "none"} size={21} />
        </button>
      </div>
      <h3>
        <button onClick={view}>{j.title}</button>
      </h3>
      <Meta j={j} />
      <div className="tags">
        {j.skills
          .split(",")
          .slice(0, 3)
          .map((s: string, i: number) => (
            <span key={i}>{s.trim()}</span>
          ))}
      </div>
      <div className="row foot">
        <span>{applied ? "Applied" : ago(j.posted)}</span>
        <span className="grow" />
        <button className="link" onClick={view}>
          View job <ArrowUpRight size={16} />
        </button>
      </div>
    </article>
  );
}
export function Meta({ j }: any) {
  return (
    <div className="meta">
      <span>
        <MapPin />
        {j.city}
      </span>
      <span>
        <BriefcaseBusiness />
        {j.years}–{j.maximum} yrs
      </span>
      <span>
        <Building2 />
        {j.mode}
      </span>
    </div>
  );
}
export function Modal({ title, close, children }: any) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="dialogTitle row">
          <h2>{title}</h2>
          <button className="bare" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="stack dialogBody">{children}</div>
      </div>
    </dialog>
  );
}
export function Field({
  name,
  label,
  options,
  value,
  type = "text",
  optional = false,
  change,
  ...props
}: any) {
  return (
    <label className={type === "checkbox" ? "check" : "field"}>
      {type !== "checkbox" && label}
      {options ? (
        <select
          name={name}
          required={!optional}
          defaultValue={value}
          onChange={change}
          {...props}
        >
          {options.map((x: any) => (
            <option key={x.value ?? x} value={x.value ?? x}>
              {x.label ?? x}
            </option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea
          name={name}
          rows={4}
          defaultValue={value}
          onChange={change}
          required={!optional}
          {...props}
        />
      ) : type === "checkbox" ? (
        <>
          <input
            name={name}
            type="checkbox"
            defaultChecked={value}
            required={!optional}
            onChange={change}
          />
          {label}
        </>
      ) : (
        <input
          name={name}
          defaultValue={value}
          type={type}
          required={!optional}
          onChange={change}
          {...props}
        />
      )}
    </label>
  );
}
export function fields(form: HTMLFormElement) {
  const f: Item = Object.fromEntries(new FormData(form));
  form
    .querySelectorAll("input[type=checkbox]")
    .forEach((x: any) => (f[x.name] = x.checked));
  return f;
}
export function Form({
  children,
  send,
  label = "Save changes",
  extra,
  change,
}: any) {
  return (
    <form
      className="stack"
      onChange={(e) => change?.(e.currentTarget)}
      onSubmit={(e) => {
        e.preventDefault();
        send(fields(e.currentTarget), e.currentTarget);
      }}
    >
      {children}
      <div className="row wrap">
        {extra}
        <button className="primary">{label}</button>
      </div>
    </form>
  );
}
