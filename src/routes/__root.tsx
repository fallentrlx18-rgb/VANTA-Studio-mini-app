import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { useEffect } from "react";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Vanta Studio" },
      {
        name: "description",
        content: "Бот Vanta Studio: о студии, ответы на вопросы и запись на Zoom или офлайн.",
      },
      { name: "theme-color", content: "#090909" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => {
    useEffect(() => {
      const script = document.createElement("script");
      script.src = "https://telegram.org/js/telegram-web-app.js?1";
      script.async = true;
      script.onload = () => {
        const webApp = (window as Window & { Telegram?: { WebApp?: {
          ready: () => void;
          expand: () => void;
          setHeaderColor?: (color: string) => void;
          setBackgroundColor?: (color: string) => void;
        } } }).Telegram?.WebApp;
        webApp?.ready();
        webApp?.expand();
        webApp?.setHeaderColor?.("#090909");
        webApp?.setBackgroundColor?.("#090909");
      };
      document.head.appendChild(script);
      return () => script.remove();
    }, []);

    return (
    <html lang="ru" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
    );
  },
});
