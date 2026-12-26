import { Item } from "../../ui";
import { time } from "../../ui";
export function Schedule({ r, apps }: any) {
  return (
    <>
      {" "}
      {r === "Interviewer" && (
        <div className="stats">
          <div className="panel">
            <small>Assigned interviews</small>
            <h1>{apps.length}</h1>
          </div>
          <div className="panel">
            <small>Next appointment</small>
            <h2>
              {time(
                apps
                  .map((a: Item) => a.slot)
                  .filter((x: string) => Date.parse(x) > Date.now())
                  .sort()[0],
              )}
            </h2>
          </div>
          <div className="panel">
            <small>Awaiting feedback after slot</small>
            <h1>
              {
                apps.filter((a: Item) => Date.parse(a.slot) <= Date.now())
                  .length
              }
            </h1>
          </div>
        </div>
      )}
    </>
  );
}
