import { notFound } from "next/navigation";
import { IncidentsView } from "@/components/IncidentsView";
import { PageTitle } from "@/components/PageTitle";
import { DEPARTMENTS } from "@/lib/routing";

export const generateStaticParams = () => DEPARTMENTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/control/departments/[slug]">) {
  const { slug } = await params;
  return { title: DEPARTMENTS.find((d) => d.slug === slug)?.name };
}

export default async function Page({ params }: PageProps<"/control/departments/[slug]">) {
  const { slug } = await params;
  const team = DEPARTMENTS.find((d) => d.slug === slug);
  if (!team) notFound();
  return (
    <>
      <PageTitle title={team.name} text={team.handles} />
      <IncidentsView team={team.name} />
    </>
  );
}
