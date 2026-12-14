import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GlobalAppShell } from "@/components/GlobalAppShell";
import { CATEGORIES, getCategoryBySlug } from "@/data/shell-data";
import { getCurrentUser } from "@/lib/auth";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sub?: string | string[] }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({
    slug: category.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return {
      title: "Category Not Found | Globalbaba",
    };
  }

  return {
    title: `${category.b2bLabel} | Globalbaba`,
    description: category.description,
  };
}

function CategoryPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading category subcategories"
      className="min-h-screen bg-[#F4F5F7] text-[#111827] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
    >
      <div className="h-[108px] border-b border-blue-200/70 bg-[#EFF6FF] dark:border-[#1F2937] dark:bg-[#161B26]" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white p-6 dark:border-[#1F2937] dark:bg-[#111827]">
          <div className="h-7 w-72 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/80" />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-[#E5E7EB] bg-white p-5 dark:border-[#1F2937] dark:bg-[#111827]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

async function CategoryPageContent({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const initialSubcategory =
    typeof resolvedSearchParams.sub === "string"
      ? resolvedSearchParams.sub
      : undefined;

  const initialBuyer = await getCurrentUser();

  return (
    <GlobalAppShell
      routeCategory={category}
      initialSubcategory={initialSubcategory}
      initialBuyer={initialBuyer}
    />
  );
}

export default function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <CategoryPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
