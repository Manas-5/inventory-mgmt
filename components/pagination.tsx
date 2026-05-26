import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  searchParams: Record<string, string | undefined>; //map of other search params to preserve in pagination links
}

export default function Pagination({
  currentPage,
  totalPages,
  baseUrl,
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) return null; // Don't render pagination if there's only one page

  const getPageUrl = (page: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v) params.set(k, v);
    }
    params.set("page", String(page));
    return `${baseUrl}?${params.toString()}`;
  };

  // This function calculates which page numbers to show in the pagination control, including "..." where appropriate
  const getVisiblePages = () => {
    const delta = 2; //how many pages to show on either side of the current page
    const range: number[] = [];
    const rangeWithDots: (number | "...")[] = [];
    // Always show the first page, then calculate a range around the current page, and always show the last page, using "..." if there's a gap
    for (
      let i = Math.max(2, currentPage - delta); //start from 2 because we always show page 1
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, "...");
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push("...", totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const visiblePages = getVisiblePages();
  const prevDisabled = currentPage <= 1;
  const nextDisabled = currentPage >= totalPages;
// link represented by a button that is back and forward represented by the chevron icons
  return (
    <nav className="flex items-center justify-center gap-1">
      <Link
        href={prevDisabled ? "#" : getPageUrl(currentPage - 1)}
        className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg ${
          prevDisabled
            ? "text-gray-400 cursor-not-allowed bg-gray-100 pointer-events-none"
            : "text-gray-700 hover:bg-gray-100 bg-white border border-gray-300"
        }`}
        aria-disabled={prevDisabled}
        tabIndex={prevDisabled ? -1 : undefined}
      >
        <ChevronLeft className="w-4 h-4" /> Previous
      </Link>

      {visiblePages.map((page, key) => {
        if (page === "...") {
          return (
            <span key={key} className="px-3 py-2 text-sm text-gray-500">
              ...
            </span>
          );
        }
//key is used as a unique identifier for each page link in the pagination control, which is important for React's rendering optimization. The page number is used to determine if the link corresponds to the current page, and to generate the correct URL for that page.
        const pageNumber = page as number;
        const isCurrentPage = pageNumber === currentPage;

        return (
          <Link
            key={key}
            href={getPageUrl(pageNumber)}
            className={`px-3 py-2 text-sm font-medium rounded-lg ${
              isCurrentPage
                ? "bg-purple-600 text-white"
                : "text-gray-700 hover:bg-gray-100 bg-white border border-gray-300"
            }`}
            aria-current={isCurrentPage ? "page" : undefined}
          >
            {pageNumber}
          </Link>
        );
      })}

      <Link
        href={nextDisabled ? "#" : getPageUrl(currentPage + 1)}
        className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg ${
          nextDisabled
            ? "text-gray-400 cursor-not-allowed bg-gray-100 pointer-events-none"
            : "text-gray-700 hover:bg-gray-100 bg-white border border-gray-300"
        }`}
        aria-disabled={nextDisabled}
        tabIndex={nextDisabled ? -1 : undefined}
      >
        Next
        <ChevronRight className="w-4 h-4" />
      </Link>
    </nav>
  );
}
