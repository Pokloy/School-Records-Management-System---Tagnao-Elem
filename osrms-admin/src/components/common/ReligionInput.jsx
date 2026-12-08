import { useMemo, useState } from "react";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ChevronDown } from "lucide-react";

const RELIGION_OPTIONS = [
    "Roman Catholic",
    "Islam",
    "Iglesia ni Cristo",
    "Evangelical",
    "Seventh-day Adventist",
    "Aglipayan (Philippine Independent Church)",
    "Bible Baptist Church",
    "United Church of Christ in the Philippines",
    "Jehovah's Witnesses",
    "Born Again Christian",
    "Protestant",
    "Buddhism",
];

export default function ReligionInput({
    value,
    onChange,
    onBlur,
    placeholder = "Select or type religion",
}) {
    const [open, setOpen] = useState(false);

    const filtered = useMemo(() => {
        const q = String(value || "").trim().toLowerCase();
        if (!q) return RELIGION_OPTIONS;
        return RELIGION_OPTIONS.filter((r) => r.toLowerCase().includes(q));
    }, [value]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverAnchor asChild>
                <div className="w-full">
                    <InputGroup>
                        <InputGroupInput
                            placeholder={placeholder}
                            value={value || ""}
                            onChange={(e) => {
                                onChange(e.target.value);
                                if (!open) setOpen(true);
                            }}
                            onFocus={() => setOpen(true)}
                            onBlur={onBlur}
                        />
                        <InputGroupAddon>
                            <button
                                type="button"
                                className="flex items-center"
                                tabIndex={-1}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => setOpen((v) => !v)}
                                aria-label="Toggle religion options"
                            >
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            </button>
                        </InputGroupAddon>
                    </InputGroup>
                </div>
            </PopoverAnchor>
            <PopoverContent
                align="start"
                sideOffset={4}
                className="max-h-60 w-[var(--radix-popper-anchor-width)] overflow-y-auto p-1"
                onOpenAutoFocus={(e) => e.preventDefault()}
                onCloseAutoFocus={(e) => e.preventDefault()}
            >
                {filtered.length > 0 ? (
                    filtered.map((option) => (
                        <button
                            key={option}
                            type="button"
                            className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                                onChange(option);
                                setOpen(false);
                            }}
                        >
                            {option}
                        </button>
                    ))
                ) : (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        No match. Keep typing to use a custom religion.
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}
