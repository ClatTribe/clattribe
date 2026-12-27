/** The one place the CLATutor logo is drawn, for dark backgrounds. */
export default function Brand() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- an SVG gains nothing from the image optimiser
    <img src="/portal/clatutor-logo-on-black.svg" alt="CLATutor" width={132} height={42} />
  );
}
