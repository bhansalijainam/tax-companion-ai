import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { lazy, Suspense } from "react";

// The signed-in workspace loads separately, so the public demo stays light
const WorkspaceApp = lazy(() => import("./pages/workspace/WorkspaceApp"));
const DemoPractice = lazy(() => import("./pages/practice/DemoPractice"));
const TokenUploadRoute = lazy(() => import("./pages/upload/UploadRoutes").then((m) => ({ default: m.TokenUploadRoute })));
import { CaseProvider } from "./state/CaseContext";
import { ThemeProvider } from "next-themes";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="tax-companion:theme">
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/walkthrough"
            element={
              <CaseProvider>
                <Index />
              </CaseProvider>
            }
          />
          <Route
            path="/app/*"
            element={
              <Suspense fallback={<div className="min-h-screen bg-background" />}>
                <WorkspaceApp />
              </Suspense>
            }
          />
          <Route
            path="/practice/*"
            element={
              <Suspense fallback={<div className="min-h-screen bg-background" />}>
                <DemoPractice />
              </Suspense>
            }
          />
          <Route
            path="/u/:token"
            element={
              <Suspense fallback={<div className="min-h-screen bg-background" />}>
                <TokenUploadRoute />
              </Suspense>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </ThemeProvider>
);

export default App;
