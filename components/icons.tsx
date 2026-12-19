import type { SVGProps } from "react";
type P = SVGProps<SVGSVGElement>;
const S = (d: React.ReactNode) =>
  function Icon(p: P) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" {...p}>
        {d}
      </svg>
    );
  };

export const IconMenu = S(<path d="M3 7h18M3 12h18M3 17h18" />);
export const IconClose = S(<path d="M5 5l14 14M19 5L5 19" />);
export const IconSearch = S(<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>);
export const IconHeart = S(<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />);
export const IconLeft = S(<path d="M15 4l-8 8 8 8" />);
export const IconRight = S(<path d="M9 4l8 8-8 8" />);
export const IconPhone = S(<path d="M5 3.5h3.2l1.6 4.2-2 1.3a11 11 0 0 0 7.2 7.2l1.3-2 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5C10.7 20 4 13.3 3.5 5.1A1.5 1.5 0 0 1 5 3.5z" />);
export const IconShield = S(<><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z" /><path d="M8.5 12l2.4 2.4 4.6-4.8" /></>);
export const IconStore = S(<><path d="M4 9.5V20h16V9.5" /><path d="M3 9.5L5 4h14l2 5.5c0 1.4-1.2 2.5-2.6 2.5s-2.6-1.1-2.6-2.5c0 1.4-1.2 2.5-2.6 2.5h-.4c-1.4 0-2.6-1.1-2.6-2.5 0 1.4-1.2 2.5-2.6 2.5S3 10.9 3 9.5z" /><path d="M10 20v-5h4v5" /></>);
export const IconBox = S(<><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z" /><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9" /></>);
export const IconHand = S(<><rect x="3" y="6" width="18" height="12" rx="1.5" /><path d="M3 10h18M7 14.5h3" /></>);
export const IconChat = S(<path d="M4 5h16v11H9l-5 4z" />);
export const IconUpload = S(<><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v4h16v-4" /></>);

export function IconFacebook(p: P) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...p}><path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z" /></svg>;
}
export function IconInstagram(p: P) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...p}><path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8.1c-.1-1.5-.4-2.8-1.5-3.9S17.1 2.8 15.6 2.7C14 2.6 10 2.6 8.4 2.7 6.9 2.8 5.6 3.1 4.5 4.2S3.1 6.6 3 8.1C2.9 9.7 2.9 13.7 3 15.3c.1 1.5.4 2.8 1.5 3.9s2.4 1.4 3.9 1.5c1.6.1 5.6.1 7.2 0 1.5-.1 2.8-.4 3.9-1.5s1.4-2.4 1.5-3.9c.1-1.6.1-5.6 0-7.2z" /></svg>;
}
export function IconTiktok(p: P) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...p}><path d="M16.6 3h-3v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.8a5.7 5.7 0 1 0 4.8 5.6V9.1a7 7 0 0 0 4.1 1.3V7.4c-2.2 0-4.1-1.9-4.1-4.4z" /></svg>;
}
