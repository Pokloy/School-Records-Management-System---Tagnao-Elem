import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

const BlockingLoaderDialog = ({ open, title, description }) => (
    <Dialog open={open}>
        <DialogContent
            showCloseButton={false}
            aria-busy="true"
            className="sm:max-w-sm"
            onEscapeKeyDown={(event) => event.preventDefault()}
            onInteractOutside={(event) => event.preventDefault()}
        >
            <DialogHeader className="items-center text-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden="true" />
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
        </DialogContent>
    </Dialog>
);

export default BlockingLoaderDialog;
