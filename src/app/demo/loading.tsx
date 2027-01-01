import {
  ListRowSkeleton,
  PageHeaderSkeleton,
  Skeleton,
} from "@/components/ui/skeleton";

export default function DemoSectionLoading() {
  return (
    <div
      className="space-y-5 pb-8"
      aria-busy="true"
      aria-label="Memuat Demo NikahPlan"
    >
      <PageHeaderSkeleton />
      <Skeleton className="h-44 w-full rounded-[24px]" />
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <Skeleton className="h-16 w-full rounded-[16px]" />
        <Skeleton className="h-16 w-full rounded-[16px]" />
        <Skeleton className="h-16 w-full rounded-[16px]" />
        <Skeleton className="h-16 w-full rounded-[16px]" />
        <Skeleton className="col-span-2 sm:col-span-1 h-16 w-full rounded-[16px]" />
      </div>
      <div className="space-y-2.5">
        <ListRowSkeleton />
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    </div>
  );
}
