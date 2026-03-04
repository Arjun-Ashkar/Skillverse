import { cn } from "../../lib/utils"; // We'll create utils next

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("animate-pulse rounded-md bg-slate-800/50", className)}
            {...props}
        />
    );
}

export { Skeleton };
