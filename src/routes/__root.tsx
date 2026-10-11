import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/Navbar";
import { BranchWelcome } from "@/components/BranchWelcome";
import { ProfileOnboarding } from "@/components/ProfileOnboarding";
import { AuthProvider } from "@/lib/auth";
import { LearningReminders } from "@/components/LearningReminders";
import { MotionPage } from "@/components/motion";
import { BottomNav } from "@/components/BottomNav";
import { AnimatePresence } from "framer-motion";




function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

const SITE_TITLE = "StudyLuna.ai | Learn at your pace";
const SITE_DESCRIPTION =
  "StudyLuna.ai is an AI-powered learning platform that helps engineering students with roadmaps, AI guidance, projects, skills, career preparation, and learning resources.";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:site_name", content: "StudyLuna.ai" },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "StudyLuna.ai",
          alternateName: "StudyLuna AI",
          url: "https://studyluna-ai.lovable.app",
          description: SITE_DESCRIPTION,
        }),
      },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});



function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="student-light">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isHomepage = pathname === "/";
  const pageTone = isHomepage ? "home" : pathname === "/auth" ? "login"
    : pathname.startsWith("/hub") ? "warm"
    : /^\/(categories|roadmaps|subjects)/.test(pathname) ? "lavender"
    : /^\/(skills|projects|student-projects)/.test(pathname) ? "teal"
    : pathname.startsWith("/government-jobs") ? "cool" : "plain";

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <div className="student-app flex min-h-screen flex-col" data-page={pageTone}>
          <Navbar />


          <main className="flex-1">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <PageTransition />
          </main>
          {!isHomepage && <Footer />}
          <BottomNav />
        </div>
        {!isHomepage && <BranchWelcome />}
        {!isHomepage && <LearningReminders />}
        <ProfileOnboarding />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}


/** Fades route content in on navigation. Reduced-motion users see no animation. */
function PageTransition() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <AnimatePresence mode="wait" initial={false}>
      <MotionPage key={pathname}>
        <Outlet />
      </MotionPage>
    </AnimatePresence>
  );
}
