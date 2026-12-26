import { Item } from "../../ui";
import { Form, Field } from "../../ui";
export function Offer({ a, r, s, isC, act }: any) {
  return (
    <>
      {" "}
      {a.offer_archive?.length > 0 && (
        <details>
          <summary>Previous offer versions</summary>
          {a.offer_archive.map((o: Item) => (
            <p key={o.revision}>
              Version {o.revision} · {o.terms}
            </p>
          ))}
        </details>
      )}
      {a.stage === "Joining" && ["Candidate", "HR"].includes(r) && (
        <div className="block">
          <Form
            label="Save checklist"
            send={(f: Item) =>
              act("checklist", a, f, "Checklist updated", true)
            }
          >
            <h3>Day one checklist</h3>
            {s.checklist[r].map((task: string) => (
              <Field
                key={task}
                name={task}
                type="checkbox"
                optional
                label={task}
                value={a.tasks?.[r]?.includes(task)}
              />
            ))}
            <small>
              Candidate {a.tasks?.Candidate?.length || 0}/3 · HR{" "}
              {a.tasks?.HR?.length || 0}/3
            </small>
          </Form>
        </div>
      )}
      {a.offer &&
        (!isC ||
          ["Offer", "Verification", "Joining", "Joined"].includes(a.stage)) && (
          <div className="block">
            <b>Simulated offer · version {a.offer.revision}</b>
            <p>{a.offer.terms}</p>
          </div>
        )}
    </>
  );
}
