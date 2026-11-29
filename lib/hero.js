// Hero portrait helpers shared by the client Portrait and the server preload in app/page.jsx.
/** Rendered width: the portrait box is 72svh tall (64svh below 640px) with a 3:4 aspect. */
export const HERO_SIZES = "(min-width: 640px) 54svh, 48svh";
export const heroSrcSet = (photo, ext) => photo.sources.map((w) => `${photo.base}-${w}.${ext} ${w}w`).join(", ");
