import { api } from "./client";
import { useState } from "react";
import { Item } from "./ui";
export function Import({ toast, open, load, run }: any) {
  const [csv, set] = useState(""),
    [preview, show] = useState<Item[]>([]);
  return (
    <>
      <p>
        Stage up to 50 full-time professional roles. Duplicate titles in the
        same city are flagged. Each new role goes to a manager for approval.
      </p>
      <a href="/openings.csv" download>
        Download sample CSV
      </a>
      <input
        type="file"
        aria-label="Job CSV"
        accept=".csv"
        onChange={async (e) => {
          show([]);
          let file = e.target.files?.[0];
          if (file) set(await file.text());
        }}
      />
      <button
        className="secondary"
        disabled={!csv}
        onClick={() =>
          run(async () =>
            show(await api("imports", { action: "preview", fields: { csv } })),
          )
        }
      >
        Validate and preview
      </button>
      {preview.map((x) => (
        <div key={x.line} className="block">
          {x.line} · {x.data.title} · {x.data.city}
          <p className={x.errors.length ? "danger" : ""}>
            {x.errors.join(", ") || "Ready for approval"}
          </p>
        </div>
      ))}
      {!!preview.length && (
        <button
          className="primary"
          disabled={preview.some((x) => x.errors.length)}
          onClick={() =>
            run(async () => {
              await api("imports", { action: "commit", fields: { csv } });
              await load();
              open();
              toast("Openings submitted for approval");
            })
          }
        >
          Import {preview.length} openings
        </button>
      )}
    </>
  );
}
