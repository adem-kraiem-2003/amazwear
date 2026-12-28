const LINE = "origin-center [transform-box:fill-box] transition-[translate,rotate,opacity] duration-move ease-drawer";

/** Three lines that turn into a cross while the drawer around them is shown. Same drawing as our thin icons. */
export default function MenuIcon() {
  return (
    <svg
      viewBox="0 0 256 256"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="8"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M40 64h176" className={`${LINE} group-data-shown/drawer:translate-y-[64px] group-data-shown/drawer:rotate-45`} />
      <path d="M40 128h176" className={`${LINE} group-data-shown/drawer:opacity-0`} />
      <path d="M40 192h176" className={`${LINE} group-data-shown/drawer:-translate-y-[64px] group-data-shown/drawer:-rotate-45`} />
    </svg>
  );
}
