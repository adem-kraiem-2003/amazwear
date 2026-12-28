type Props = {
  open: boolean;
  id?: string;
  children: React.ReactNode;
};

/** Opens to the real height of its content. Closed, that content is out of reach. Pad the content: its edges are clipped. */
export default function Fold({ open, id, children }: Props) {
  return (
    <div
      id={id}
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-move ${
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
