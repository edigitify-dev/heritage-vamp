import type { Metadata } from "next";
import { Suspense } from "react";
import CollectionsClient from "@/components/shop/CollectionsClient";

export const metadata: Metadata = {
  title: "Shop blinds | Heritage Window Solutions",
  description:
    "Browse every blind style, filter by room, light control and price, choose your colour and size, and order made-to-measure blinds online.",
};

// useSearchParams (filters live in the URL) needs a Suspense boundary
export default function CollectionsPage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-ivory" />}>
      <CollectionsClient />
    </Suspense>
  );
}
