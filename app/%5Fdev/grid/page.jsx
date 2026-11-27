// Served at /_dev/grid. The folder is named "%5Fdev" because Next.js treats
// folders starting with "_" as private (not routable); %5F is an encoded "_".
import { notFound } from "next/navigation";
import DevGrid from "./DevGrid";

export const metadata = { title: "Dev grid", robots: { index: false, follow: false } };

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DevGrid />;
}
