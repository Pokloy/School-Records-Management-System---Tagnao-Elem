import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TableRefreshButton({ onRefresh, isRefreshing }) {
    return (
        <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => onRefresh()}
            disabled={isRefreshing}
            aria-label="Refresh table"
            className="h-9 shrink-0"
        >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
        </Button>
    );
}
