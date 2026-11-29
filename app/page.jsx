import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Work from "@/components/sections/Work";
import Thesis from "@/components/sections/Thesis";
import Stack from "@/components/sections/Stack";
import Journey from "@/components/sections/Journey";
import GitHub from "@/components/sections/GitHub";
import Contact from "@/components/sections/Contact";
import { site } from "@/data";
import { getGitHubContributions } from "@/lib/github";

// Single page: #intro, #about, #work, #thesis, #stack, #journey, #github, #contact.
// GitHub data is fetched here on the server (token stays server-side), revalidated every 6 h.
export default async function Page() {
  const github = await getGitHubContributions(site.githubUsername);
  return (
    <>
      <Hero />
      <About />
      <Work />
      <Thesis />
      <Stack />
      <Journey />
      <GitHub data={github} />
      <Contact />
    </>
  );
}
