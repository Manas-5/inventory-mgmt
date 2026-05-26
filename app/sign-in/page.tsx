"use client";

import { SignIn, useStackApp, useUser } from "@stackframe/stack";
import Link from "next/link";
import { Suspense } from "react";

function HomeLink() {
  const app = useStackApp();
  app.useProject();
  useUser({ includeRestricted: true });
  return (
    <Link
      href="/"
      className="stack-scope inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-9 px-4 py-2 bg-black text-white hover:bg-zinc-800 w-full"
    >
      Home
    </Link>
  );
}

export default function SignInPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-gradient-to-br from-purple-50 to-purple-100">
      <div className="w-full flex flex-col items-stretch gap-4" style={{ maxWidth: 380, flexBasis: 380 }}>
        <SignIn />
        <Suspense fallback={null}>
          <HomeLink />
        </Suspense>
      </div>
    </div>
  );
}
