import { notFound } from "next/navigation";
import Portal from "../workspace";
import { portals, findPortal } from "../portals/config";
export const dynamicParams = false;
export function generateStaticParams() {
  return portals.map(({ id }) => ({ portal: id }));
}
type Props = { params: Promise<{ portal: string }> };
export async function generateMetadata({ params }: Props) {
  return {
    title:
      findPortal((await params).portal)?.label + " dashboard | TCS Careers",
  };
}
export default async function Dashboard({ params }: Props) {
  const portal = findPortal((await params).portal);
  if (!portal) notFound();
  return <Portal slug={portal.id} />;
}
