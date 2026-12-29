import "./success.css";

export default function SuccessAnimation({ className }: { className: string }) {
  return (
    <div className={`order-tile flex items-center justify-center rounded-full ${className}`}>
      <svg className="size-1/2 text-on-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path className="order-tick" d="M5 13l4 4L19 7" pathLength={1} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
