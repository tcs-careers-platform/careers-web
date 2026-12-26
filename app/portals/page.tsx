import { Logo, Art } from "../art";
import {
  ArrowUpRight,
  UserRound,
  Users,
  ClipboardCheck,
  CalendarDays,
  Handshake,
  Settings2,
  Headphones,
} from "lucide-react";
import { portals } from "./config";
export const metadata = { title: "Choose a portal | TCS Careers" };
export default function Directory() {
  return (
    <div className="gateway">
      <header>
        <div className="shell row top">
          <a className="brand row" href="/">
            <Logo />
            <span>Careers</span>
          </a>
          <span className="grow" />
          <a href="/" className="link">
            Explore jobs
          </a>
        </div>
      </header>
      <main>
        <div className="hero">
          <Art />
          <div className="shell">
            <h1>
              Choose your portal<em>.</em>
            </h1>
            <p>Each portal opens in a new tab with its own sign-in.</p>
          </div>
        </div>
        <div className="shell directory">
          {portals.map((portal, i) => {
            const Icon = [
              UserRound,
              Users,
              ClipboardCheck,
              CalendarDays,
              Handshake,
              Settings2,
              Headphones,
            ][i];
            return (
              <a
                key={portal.id}
                className="panel stack"
                target="_blank"
                rel="noopener"
                href={"/" + portal.id}
              >
                <div className="row">
                  <span
                    className="tile"
                    style={{
                      color: portal.color,
                      background: portal.color + "12",
                    }}
                  >
                    <Icon size={22} />
                  </span>
                  <span className="grow" />
                  <ArrowUpRight size={20} />
                </div>
                <h2>{portal.label}</h2>
                <p>{portal.description}</p>
              </a>
            );
          })}
        </div>
      </main>
      <footer className="shell">
        Independent TCS Careers demo · Synthetic data only
      </footer>
    </div>
  );
}
