export async function api(route: string, data?: any) {
  const slug = window.location.pathname.split("/")[1] || "public";
  let res = await fetch("/api/" + slug + "/" + route, {
    method: data ? "POST" : "GET",
    headers:
      data instanceof FormData
        ? { "x-careers": "local" }
        : {
            "x-careers": "local",
            "Content-Type": "application/json",
            "Idempotency-Key": crypto.randomUUID(),
          },
    body: data instanceof FormData ? data : JSON.stringify(data),
    cache: "no-store",
  });
  if (res.status === 401 && route !== "login" && slug !== "public") {
    window.location.replace("/" + slug + "/login" + window.location.search);
    throw Error("Sign in to continue.");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw Error(
      typeof err.detail === "string"
        ? err.detail
        : "Unable to complete request. Check the API and retry.",
    );
  }
  return res.json();
}
