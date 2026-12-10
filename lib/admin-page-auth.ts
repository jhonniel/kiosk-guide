import { redirect } from "next/navigation";
import { getAdminSession, hasPermission, isFullAdmin } from "@/lib/admin-auth";
import type { AdminPermissionName } from "@/features/admin/permissions";
import type { Session } from "next-auth";

/** Gate an admin page: login required, optional feature permission. */
export async function requireAdminPage(
  permission?: AdminPermissionName
): Promise<Session> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (permission && !hasPermission(session, permission)) {
    redirect("/admin");
  }
  return session;
}

/** Gate a page that only full administrators may open (e.g. user access management). */
export async function requireFullAdminPage(): Promise<Session> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (!isFullAdmin(session)) redirect("/admin");
  return session;
}
