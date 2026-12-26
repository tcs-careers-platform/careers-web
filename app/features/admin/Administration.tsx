import { Item } from "../../ui";
import { Form, Field, time } from "../../ui";
export function Administration({ page, s, act }: any) {
  return (
    <>
      {" "}
      {page === "Settings" && (
        <div className="panel">
          <Form send={(f: Item) => act("settings", s.settings, f)}>
            <Field
              name="notice"
              label="Site announcement"
              optional
              value={s.settings.notice}
            />
            {[
              ["ai", "Enable assistant"],
              ["alerts", "Enable saved search alerts"],
              ["maintenance", "Pause application submissions"],
            ].map(([k, l]) => (
              <Field
                key={k}
                name={k}
                label={l}
                type="checkbox"
                value={s.settings[k]}
                optional
              />
            ))}
          </Form>
        </div>
      )}
      {page === "Audit log" && (
        <>
          <h2>Integration receipts</h2>
          <div className="panel">
            {!s.deliveries.length && (
              <p>Simulated provider receipts will appear here.</p>
            )}
            {s.deliveries.map((d: Item) => (
              <div className="item row wrap" key={d.id}>
                <b>{d.provider}</b> {d.label} · {d.ref}
                <span className="grow" />
                <span className="badge">{d.status}</span>
                {time(d.at)}
              </div>
            ))}
          </div>
          <h2>Activity</h2>
        </>
      )}
      {page === "Audit log" && (
        <div className="panel">
          {s.audit.length === 0 && <p>Activity will appear here.</p>}
          {s.audit.map((e: Item) => (
            <div className="item row wrap" key={e.id}>
              <b>{e.actor}</b>
              {e.action} · {e.ref}
              <span className="grow" />
              {time(e.at)}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
