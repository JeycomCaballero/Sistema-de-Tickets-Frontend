"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export function ProtegerRuta({
  roles,
  children,
}: {
  roles?: string[];
  children: ReactNode;
}) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const tieneAlgunRol = useAuthStore((s) => s.tieneAlgunRol);

  useEffect(() => {
    if (!token) {
      router.replace("/auth?mode=login");
      return;
    }
    if (roles && roles.length > 0 && !tieneAlgunRol(...roles)) {
      router.replace("/panel");
    }
  }, [token, user, roles, router, tieneAlgunRol]);

  if (!token) return null;
  if (roles && roles.length > 0 && !tieneAlgunRol(...roles)) return null;

  return <>{children}</>;
}
