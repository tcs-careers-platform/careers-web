import type { Item } from "./ui";
export function parseSearch(text: string, cities: string[]) {
  let query = text
    .trim()
    .toLowerCase()
    .replace(/bangalore/g, "bengaluru")
    .replace(/wfh|work from home/g, "remote")
    .replace(/on site|onsite/g, "on-site")
    .replace(/data science/g, "data sci");
  const places = cities.filter((x) => query.includes(x.toLowerCase()));
  for (const c of places) query = query.replaceAll(c.toLowerCase(), " ");
  const years = query.match(/(\d{1,2})\s*(?:years?|yrs?)\b/);
  const days = /no night shifts?|day shifts? only/.test(query);
  const excluded: string[] = [];
  query = query
    .replace(/no night shifts?|day shifts? only/g, " ")
    .replace(
      /(?:no|not|exclude|without)\s+(remote|hybrid|on-site)/g,
      (_, word) => {
        excluded.push(word);
        return " ";
      },
    );
  const modes = ["hybrid", "remote", "on-site"].filter((w) =>
    query.includes(w),
  );
  for (const mode of modes) query = query.replaceAll(mode, " ");
  const terms = query
    .replace(
      /\b(jobs?|roles?|for|in|with|and|or|i|want|a|years?|yrs?|of|experience|looking|find|me|show|the|as|to|work|from|opportunities|please|positions?|only|id)\b/g,
      " ",
    )
    .replace(/\b\d{1,2}\b/g, "")
    .split(/[\s,]+/)
    .filter(Boolean);
  const chips = [
    ...places,
    ...modes,
    ...excluded.map((x) => "Exclude " + x),
    ...(years ? [years[1] + " years"] : []),
  ];
  const match = (j: Item) => {
    if (
      (places.length && !places.includes(j.city)) ||
      (modes.length && !modes.includes(j.mode.toLowerCase())) ||
      excluded.includes(j.mode.toLowerCase())
    )
      return false;
    if (years && (+years[1] < j.years || +years[1] > j.maximum)) return false;
    return terms.every((t) =>
      [j.title, j.skills, j.id, j.category, j.program]
        .join(" ")
        .toLowerCase()
        .includes(t),
    );
  };
  return { chips, match, days };
}
