import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";
import { isAdminRequest } from "@/lib/admin-session.server";

export const Route = createFileRoute("/api/admin-logins")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!isAdminRequest(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
        try {
          const sql = await getSql();
          const events = await sql<{ id: number; occurred_at: Date | string; success: boolean; user_agent: string }>`
            select id, occurred_at, success, user_agent from vanta_admin_login_events order by occurred_at desc limit 100
          `;
          return Response.json({ events });
        } catch (error) {
          console.error("[admin-logins] journal load failed", error);
          return Response.json({ error: "Не удалось загрузить журнал входов" }, { status: 503 });
        }
      },
    },
  },
});
