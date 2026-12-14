"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import type { Rol } from "@/types/api.types";

export function ProtegerRuta({
  roles,
  children,
}: {
  roles?: Rol[];
  children: ReactNode;
}) {
  const router = useRouter();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const tieneAlgunRol = useAuthStore((s) => s.tieneAlgunRol);

  useEffect(() => {
    if (!accessToken) {
      router.replace("/auth?mode=login");
      return;
    }
    if (roles && roles.length > 0 && !tieneAlgunRol(...roles)) {
      router.replace("/panel");
    }
  }, [accessToken, user, roles, router, tieneAlgunRol]);

  if (!accessToken) return null;
  if (roles && roles.length > 0 && !tieneAlgunRol(...roles)) return null;

  return <>{children}</>;
}
