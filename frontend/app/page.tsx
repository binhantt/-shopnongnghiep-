import { Suspense } from "react";
import { StorefrontHomePage } from "@/features/storefront/components/StorefrontHomePage";

export default function Home() {
  return (
    <Suspense fallback={<main className="min-h-screen" style={{ backgroundColor: "var(--shop-bg)" }} />}>
      <StorefrontHomePage />
    </Suspense>
  );
}
