import { cn } from '@/lib/utils';

/**
 * Seamless CSS ticker. Two identical copies of the list are translated
 * -50%, so the loop never shows a seam. Pauses for reduced-motion users.
 */
export function Marquee({
  items,
  separator = '✦',
  className,
  itemClassName,
  durationSeconds = 30,
}: {
  items: string[];
  separator?: React.ReactNode;
  className?: string;
  itemClassName?: string;
  durationSeconds?: number;
}) {
  const copy = (hidden: boolean) => (
    <div
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className={cn('flex items-center whitespace-nowrap', itemClassName)}
        >
          <span>{item}</span>
          <span className="mx-6 opacity-60 sm:mx-9">{separator}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={cn('overflow-hidden', className)}>
      <div
        className="animate-huss-marquee flex w-max"
        style={{ animationDuration: `${durationSeconds}s` }}
      >
        {copy(false)}
        {copy(true)}
      </div>
    </div>
  );
}
