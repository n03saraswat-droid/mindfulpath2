import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: "default" | "outline" | "ghost";
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <Card className={cn("glass-card p-8 md:p-12 text-center", className)}>
      <CardContent className="flex flex-col items-center justify-center gap-4 max-w-md mx-auto">
        <div className="p-4 rounded-2xl bg-primary/10 text-primary">
          <Icon className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h3 className="font-serif text-2xl font-bold text-foreground">{title}</h3>
          <p className="text-muted-foreground text-base">{description}</p>
        </div>
        {action && (
          <Button
            onClick={action.onClick}
            variant={action.variant || "default"}
            className="w-full sm:w-auto gap-2"
          >
            {action.label}
          </Button>
        )}
        {secondaryAction && (
          <Button
            variant="ghost"
            onClick={secondaryAction.onClick}
            className="w-full sm:w-auto"
          >
            {secondaryAction.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function EmptyStateWithIllustration({
  illustration,
  title,
  description,
  action,
  className,
}: {
  illustration: ReactNode;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}) {
  return (
    <Card className={cn("glass-card p-8 md:p-12 text-center", className)}>
      <CardContent className="flex flex-col items-center justify-center gap-4 max-w-md mx-auto">
        <div className="w-24 h-24 rounded-3xl gradient-calm flex items-center justify-center mb-2">
          {illustration}
        </div>
        <div className="space-y-2">
          <h3 className="font-serif text-2xl font-bold text-foreground">{title}</h3>
          <p className="text-muted-foreground text-base">{description}</p>
        </div>
        {action && (
          <Button onClick={action.onClick} className="w-full sm:w-auto gap-2">
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}