// CV links with cache-busting (data/cv.js version = hash of the PDF + preview, scripts/process-cv.mjs).
import { site, cv } from "@/data";

/** PDF URL that changes whenever the CV file changes. */
export const cvHref = `${site.cvFile}?v=${cv.version}`;
/** File name offered by "Download CV" (the query string must not end up in it). */
export const cvDownloadName = site.cvFile.split("/").pop();
/** srcset of the preview image (1x 820 / 2x native). */
export const cvPreviewSet = (ext) => cv.preview.widths.map((w) => `/cv-preview-${w}.${ext}?v=${cv.version} ${w}w`).join(", ");
