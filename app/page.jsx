import IntroChapter from "@/components/home/IntroChapter";
import WorkChapter from "@/components/home/WorkChapter";
import StackChapter from "@/components/home/StackChapter";
import ContactChapter from "@/components/home/ContactChapter";

// Single page, four chapters: #intro, #work, #stack, #contact.
export default function Page() {
  return (
    <>
      <IntroChapter />
      <WorkChapter />
      <StackChapter />
      <ContactChapter />
    </>
  );
}
