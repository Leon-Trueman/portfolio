import IntroChapter from "@/components/home/IntroChapter";
import WorkChapter from "@/components/home/WorkChapter";
import StackChapter from "@/components/home/StackChapter";
import ContactChapter from "@/components/home/ContactChapter";
import { site } from "@/data";
import { getGitHubContributions } from "@/lib/github";

// Single page, four chapters: #intro, #work, #stack, #contact.
// GitHub data is fetched here on the server (token stays server-side), revalidated every 6 h.
export default async function Page() {
  const github = await getGitHubContributions(site.githubUsername);
  return (
    <>
      <IntroChapter />
      <WorkChapter />
      <StackChapter github={github} />
      <ContactChapter />
    </>
  );
}
