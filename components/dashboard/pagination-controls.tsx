import { Button } from "@/components/ui/button";

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  totalElements: number;
  currentCount: number;
  onPageChange: (page: number) => void;
}

export function PaginationControls(props: PaginationControlsProps) {
  return (
    <div className="flex flex-col gap-4 border-t border-slate-200 px-6 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Showing {props.currentCount} of {props.totalElements.toLocaleString()} records. Page {props.page + 1} of{" "}
        {Math.max(props.totalPages, 1)}.
      </p>
      <div className="flex gap-2">
        <Button disabled={props.page === 0} onClick={() => props.onPageChange(props.page - 1)} variant="outline">
          Previous
        </Button>
        <Button
          disabled={props.page >= props.totalPages - 1 || props.totalPages === 0}
          onClick={() => props.onPageChange(props.page + 1)}
          variant="outline"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
