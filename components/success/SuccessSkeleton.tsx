/** Only seen when the page is reloaded: the order is kept by the browser. */
export default function SuccessSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 lg:min-h-[calc(100svh-7rem)]">
      <div className="w-20 h-20 shimmer rounded-full mb-8" />
      <div className="h-12 w-48 shimmer rounded mb-4" />
      <div className="h-4 w-72 shimmer rounded mb-12" />
      <div className="w-full max-w-sm h-24 shimmer rounded-lg mb-8" />
      <div className="w-64 h-12 shimmer rounded" />
    </div>
  );
}
