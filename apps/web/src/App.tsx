import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { LoadingState } from "./components/LoadingState";

const DashboardPage = lazy(async () => ({
  default: (await import("./pages/DashboardPage")).DashboardPage
}));
const CandidatesPage = lazy(async () => ({
  default: (await import("./pages/CandidatesPage")).CandidatesPage
}));
const CandidateCreatePage = lazy(async () => ({
  default: (await import("./pages/CandidateCreatePage")).CandidateCreatePage
}));
const CandidateDetailPage = lazy(async () => ({
  default: (await import("./pages/CandidateDetailPage")).CandidateDetailPage
}));
const ApplicationsPage = lazy(async () => ({
  default: (await import("./pages/ApplicationsPage")).ApplicationsPage
}));
const ApplicationCreatePage = lazy(async () => ({
  default: (await import("./pages/ApplicationCreatePage")).ApplicationCreatePage
}));
const ApplicationDetailPage = lazy(async () => ({
  default: (await import("./pages/ApplicationDetailPage")).ApplicationDetailPage
}));

const query_client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 300_000,
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});

export function App(): JSX.Element {
  return (
    <QueryClientProvider client={query_client}>
      <BrowserRouter>
        <AppLayout>
          <Suspense fallback={<LoadingState label="Loading page..." />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/candidates" element={<CandidatesPage />} />
              <Route path="/candidates/new" element={<CandidateCreatePage />} />
              <Route path="/candidates/:id" element={<CandidateDetailPage />} />
              <Route path="/applications" element={<ApplicationsPage />} />
              <Route path="/applications/new" element={<ApplicationCreatePage />} />
              <Route path="/applications/:id" element={<ApplicationDetailPage />} />
            </Routes>
          </Suspense>
        </AppLayout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
