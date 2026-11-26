type SkeletonProps = {
  className?: string;
};

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={[
        "animate-pulse rounded-[var(--radius-md)] bg-[var(--color-concrete-100)] motion-reduce:animate-none",
        className,
      ].join(" ")}
      aria-hidden
    />
  );
}
