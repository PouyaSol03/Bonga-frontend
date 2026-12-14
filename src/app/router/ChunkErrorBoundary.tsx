import { Component, type ErrorInfo, type ReactNode } from "react";
import { NoConnectionState, ServerErrorState } from "../../shared/components/ErrorState";
import { isChunkLoadError, tryRecoverFromChunkError } from "./chunkRecovery";

type ChunkErrorBoundaryProps = {
  children: ReactNode;
  resetKey: string;
};

type ChunkErrorBoundaryState = {
  hasError: boolean;
  isChunkError: boolean;
  prevResetKey: string;
};

/**
 * Catches lazy-route chunk fetch failures and render errors, triggering a single
 * safe reload for stale-deploy chunk mismatches or showing a retry fallback.
 */
export class ChunkErrorBoundary extends Component<
  ChunkErrorBoundaryProps,
  ChunkErrorBoundaryState
> {
  state: ChunkErrorBoundaryState = {
    hasError: false,
    isChunkError: false,
    prevResetKey: this.props.resetKey,
  };

  static getDerivedStateFromProps(
    props: ChunkErrorBoundaryProps,
    state: ChunkErrorBoundaryState,
  ): Partial<ChunkErrorBoundaryState> | null {
    if (props.resetKey !== state.prevResetKey) {
      return {
        hasError: false,
        isChunkError: false,
        prevResetKey: props.resetKey,
      };
    }
    return null;
  }

  static getDerivedStateFromError(error: unknown): Partial<ChunkErrorBoundaryState> {
    return {
      hasError: true,
      isChunkError: isChunkLoadError(error),
    };
  }

  componentDidCatch(error: unknown, _info: ErrorInfo) {
    if (isChunkLoadError(error)) {
      tryRecoverFromChunkError();
    }
  }

  private handleRetry = () => {
    if (this.state.isChunkError) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, isChunkError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.state.isChunkError) {
      return <NoConnectionState onRetry={this.handleRetry} />;
    }

    return <ServerErrorState onRetry={this.handleRetry} />;
  }
}
