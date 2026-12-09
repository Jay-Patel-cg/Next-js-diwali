import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F2D5CD] bg-[#FDF1ED] text-[#C84B31]">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-bold tracking-[-0.02em] text-stone-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-stone-500">
        The listing or page you are looking for may have been removed or moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild className="rounded-full px-6">
          <Link href="/">
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full px-6">
          <Link href="/marketplace">Browse Marketplace</Link>
        </Button>
      </div>
    </div>
  );
}
