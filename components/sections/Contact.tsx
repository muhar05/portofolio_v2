import { existsSync } from "node:fs";
import { join } from "node:path";
import siteData from "@/content/site.json";
import ContactContent from "./contact/ContactContent";

export default function Contact() {
  // Remote API CV URLs are always available; local paths are verified on disk.
  const isRemoteCv = /^https?:\/\//i.test(siteData.contact.cv);
  const cvAvailable =
    isRemoteCv ||
    existsSync(
      join(process.cwd(), "public", siteData.contact.cv.replace(/^\//, ""))
    );

  return (
    <ContactContent contact={siteData.contact} cvAvailable={cvAvailable} />
  );
}
