/** Prevents fixed header from overlapping page content */
const HeaderSpacer = () => (
  <div
    className="w-full shrink-0"
    style={{ height: "var(--site-header-height, 5.5rem)" }}
    aria-hidden
  />
);

export default HeaderSpacer;
