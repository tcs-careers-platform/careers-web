import { Item } from "../../ui";
import { Form, Field } from "../../ui";
export function Tickets({ page, s, act }: any) {
  return (
    <>
      {" "}
      {page === "Support" && (
        <>
          {s.supportUnavailable ? (
            <p role="alert">Support service unavailable. Refresh to retry.</p>
          ) : (
            !s.tickets.length && <p>No support requests.</p>
          )}
          {s.tickets.map((t: Item) => (
            <div key={t.id} className="panel stack">
              <h3>
                {t.subject} · {t.from} · {t.status}
              </h3>
              <p>{t.body}</p>
              {t.reply || (
                <Form
                  send={(f: Item) => act("resolve", t, f)}
                  label="Reply and resolve"
                >
                  <Field name="reply" label="Response" type="area" />
                </Form>
              )}
            </div>
          ))}
        </>
      )}
    </>
  );
}
