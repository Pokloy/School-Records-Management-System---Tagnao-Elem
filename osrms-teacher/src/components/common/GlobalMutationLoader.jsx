import { useIsMutating } from "@tanstack/react-query";
import BlockingLoaderDialog from "@/components/common/BlockingLoaderDialog";

const GlobalMutationLoader = () => {
    const isMutating = useIsMutating();
    const isLoginMutating = useIsMutating({ mutationKey: ["auth", "login"] });

    return (
        <BlockingLoaderDialog
            open={isMutating > 0}
            title={isLoginMutating > 0 ? "Signing you in" : "Processing your request"}
            description={
                isLoginMutating > 0
                    ? "Please wait while we verify your account."
                    : "Please wait while your changes are being saved."
            }
        />
    );
};

export default GlobalMutationLoader;
