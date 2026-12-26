import { notFound } from "next/navigation";
import { portals, findPortal } from "../../portals/config";
import Login from "../../login";
export const dynamicParams = false;
export function generateStaticParams() {
  return portals.map(({ id }) => ({ portal: id }));
}
type Props = { params: Promise<{ portal: string }> };
export async function generateMetadata({ params }: Props) {
  return {
    title: findPortal((await params).portal)?.label + " sign in | TCS Careers",
  };
}
export default async function SignIn({ params }: Props) {
  const portal = findPortal((await params).portal);
  if (!portal) notFound();
  return <Login portal={portal} />;
}
