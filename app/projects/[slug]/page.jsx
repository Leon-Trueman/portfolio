import { notFound } from "next/navigation";
import { content } from "@/data/profile";
import ProjectView from "@/components/views/ProjectView";

const list = content.en.projects;

export function generateStaticParams() {
  return list.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = list.find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.summary } : {};
}

export default async function Page({ params }) {
  const { slug } = await params;
  if (!list.some((x) => x.slug === slug)) notFound();
  return <ProjectView slug={slug} />;
}
