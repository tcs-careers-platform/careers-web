"use client";
import { api } from "./client";

import { useState } from "react";
import { Art, Logo } from "./art";
import { ArrowRight, Eye, EyeOff, LayoutGrid, LockKeyhole } from "lucide-react";
import { portals } from "./portals/config";
export default function Login({
  portal,
}: {
  portal: (typeof portals)[number];
}) {
  const [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <div className="gateway">
      <header>
        <div className="shell top row">
          <a className="brand row" href="/">
            <Logo />
            <span>Careers</span>
          </a>
          <span className="grow" />
          <a className="link" href="/portals">
            <LayoutGrid size={16} /> All portals
          </a>
        </div>
      </header>
      <main className="signin">
        <div className="loginCard">
          <section>
            <Art />
            <strong>
              <LockKeyhole size={16} /> TCS Careers
            </strong>
            <h1>
              {portal.label} <br />
              portal<em>.</em>
            </h1>
            <p>{portal.description}</p>
          </section>
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              try {
                await api(
                  "login",
                  Object.fromEntries(new FormData(e.currentTarget)),
                );
                location.replace("/" + portal.id + location.search);
              } catch (e: any) {
                setError(e.message);
                setBusy(false);
              }
            }}
          >
            <h2>Sign in</h2>
            <label className="field">
              Email address
              <input
                autoComplete="username"
                name="email"
                type="email"
                required
                defaultValue={portal.id + "@careers.demo"}
              />
            </label>
            <label className="field">
              Password
              <span className="relative">
                <input
                  name="password"
                  required
                  autoComplete="current-password"
                  type={show ? "text" : "password"}
                />
                <button
                  type="button"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            {error && (
              <p role="alert" className="danger">
                {error}
              </p>
            )}
            <button className="primary" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"} <ArrowRight size={17} />
            </button>
            <small>
              For this local demo, use the <b>{portal.id}</b> password in{" "}
              <code>.local-accounts.json</code> in the platform runtime folder.
            </small>
          </form>
        </div>
      </main>
      <footer className="shell row wrap">
        <span>Independent demo · Fictional accounts only</span>
        <span className="grow" />
        <a href="/" className="link">
          Browse public jobs
        </a>
      </footer>
    </div>
  );
}
