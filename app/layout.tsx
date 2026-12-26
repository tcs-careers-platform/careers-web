import "./style.css";
export const metadata = {
  title: "TCS Careers | Explore opportunities",
  description: "Independent careers portal demo",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
