import HeroPoster from "@/components/home/HeroPoster";
import WorkPoster from "@/components/home/WorkPoster";
import StackPoster from "@/components/home/StackPoster";
import TimelinePoster from "@/components/home/TimelinePoster";
import GitHubPoster from "@/components/home/GitHubPoster";
import ContactPoster from "@/components/home/ContactPoster";
import PosterStack from "@/components/motion/PosterStack";
import { site } from "@/data";
import { getGitHubContributions } from "@/lib/github";

// Single page, six posters: #intro, #work, #stack, #timeline, #github, #contact.
// GitHub data is fetched here on the server (token stays server-side), revalidated every 6 h.
export default async function Page() {
  const github = await getGitHubContributions(site.githubUsername);
  return (
    <>
      <HeroPoster />
      <WorkPoster />
      <StackPoster />
      <TimelinePoster />
      <GitHubPoster github={github} />
      <ContactPoster />
      {/* Last: its triggers are created after every poster's own triggers (pin included). */}
      <PosterStack />
    </>
  );
}
