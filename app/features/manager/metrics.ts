import { Item } from "../../ui";
export const approvals = (s: Item, r: string) => ({
  "Pending approvals": s.jobs.filter(
    (j: Item) => j.status === "Pending" && j.owner !== r,
  ).length,
  "Hiring decisions": s.apps.filter((a: Item) => a.stage === "Decision").length,
  "Offer approvals": s.apps.filter((a: Item) => a.stage === "Offer approval")
    .length,
});
