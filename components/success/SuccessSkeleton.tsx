const STEPS = [0, 1];

function RecapSkeleton() {
  return (
    <>
      <div className="shimmer h-3 w-24" />
      <div className="mt-6 flex gap-4">
        <div className="shimmer h-24 w-20 rounded" />
        <div className="shimmer h-24 w-40" />
      </div>
    </>
  );
}

/** Only seen when the page is reloaded, until the order kept by the browser is read. Same places as the texts to come. */
export function MobileSuccessSkeleton() {
  return (
    <div className="mx-auto w-full max-w-md px-margin-mobile pt-16 pb-12">
      <div className="relative flex flex-col items-center">
        <span className="order-thread" />
        <div className="on-thread relative flex w-full flex-col items-center gap-4 bg-background py-4">
          <div className="shimmer h-[106px] w-56" />
          <div className="shimmer h-6 w-72 max-w-full" />
        </div>
        {STEPS.map((step) => (
          <div key={step} className="on-thread relative flex w-full flex-col items-center gap-3 bg-background py-4">
            <div className="shimmer h-3 w-44" />
            <div className="shimmer h-12 w-64" />
          </div>
        ))}
      </div>
      <div className="shimmer mt-6 h-12 w-full rounded" />
      <div className="mt-14"><RecapSkeleton /></div>
    </div>
  );
}

export function DesktopSuccessSkeleton() {
  return (
    <div className="relative min-h-[calc(100svh-7rem)]">
      <span className="order-thread" />
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 px-margin-desktop py-20">
        <div className="flex flex-col items-end pr-16">
          <div className="shimmer h-40 w-96 max-w-full" />
          <div className="shimmer mt-8 h-7 w-80 max-w-full" />
          <div className="shimmer mt-10 h-12 w-56 rounded" />
        </div>
        <div className="pl-16">
          <div className="flex flex-col gap-12">
            {STEPS.map((step) => (
              <div key={step} className="flex flex-col gap-3">
                <div className="shimmer h-3 w-44" />
                <div className="shimmer h-12 w-80 max-w-full" />
              </div>
            ))}
          </div>
          <div className="mt-16"><RecapSkeleton /></div>
        </div>
      </div>
    </div>
  );
}
