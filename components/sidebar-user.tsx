"use client";

import { UserButton, useUser } from "@stackframe/stack";
import { useEffect } from "react";

export default function SidebarUser() {
  const user = useUser();

  useEffect(() => {
    if (!user) return;
    const current = user.displayName?.trim();
    if (current && current.toLowerCase() !== "anonymous") return;
    const fallback = user.primaryEmail?.split("@")[0];
    if (!fallback) return;
    user.update({ displayName: fallback });
  }, [user]);

  return <UserButton showUserInfo />;
}
