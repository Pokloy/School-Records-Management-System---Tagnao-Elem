import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./table-spacing.css";
import { router } from "./route/routes.jsx";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import GlobalMutationLoader from "@/components/common/GlobalMutationLoader";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            staleTime: 1000 * 60 * 5,
        },
    },
});

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <TooltipProvider delayDuration={0}>
                <RouterProvider router={router} />
                <GlobalMutationLoader />
                <Toaster richColors position="top-right" />
            </TooltipProvider>
        </QueryClientProvider>
    </StrictMode>,
);
