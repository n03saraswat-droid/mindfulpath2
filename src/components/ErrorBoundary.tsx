import { Component, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center min-h-[400px] p-4">
          <Card className="glass-card w-full max-w-md">
            <CardContent className="p-6 text-center space-y-4">
              <div className="p-3 rounded-full bg-destructive/10 text-destructive mx-auto w-12 h-12 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-foreground">Something went wrong</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  This section couldn't load. It might be a temporary issue.
                </p>
                {this.state.error && (
                  <details className="mt-3 text-left text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                    <summary className="cursor-pointer mb-1">Error details</summary>
                    <pre className="whitespace-pre-wrap">{this.state.error.message}</pre>
                  </details>
                )}
              </div>
              <div className="flex gap-2 justify-center">
                <Button onClick={this.handleRetry} className="gap-1.5">
                  <RefreshCw className="w-4 h-4" /> Try again
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/app?section=dashboard">
                    <Home className="w-4 h-4 mr-1.5" /> Go to Dashboard
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;