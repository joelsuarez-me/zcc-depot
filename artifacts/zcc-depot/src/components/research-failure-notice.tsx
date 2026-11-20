import { AlertTriangle, RefreshCw } from "lucide-react";

export function ResearchFailureNotice({ message, hasDraft, status, onLogin, onRetry }: {
  message: string; hasDraft: boolean; status?: number | null;
  onLogin: () => void; onRetry: () => void;
}) {
  return (
    <div role="alert" className="grid grid-cols-[1rem_minmax(0,1fr)] items-start gap-x-3 gap-y-3 border-b border-[#9a4b2a]/20 bg-[#f6e9e2] px-5 py-4 text-sm text-[#7a3a1f] sm:grid-cols-[1rem_minmax(0,1fr)_auto] md:px-8" data-testid="status-research-error">
      <AlertTriangle className="mt-0.5 h-4 w-4" aria-hidden />
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="font-semibold">Research didn't finish</p>
        <p className="mt-1 leading-relaxed">{message}</p>
        {hasDraft && <p className="mt-2 leading-relaxed">Your unfinished draft is preserved below. PDF export becomes available once research completes.</p>}
      </div>
      {status === 401 ? (
        <button type="button" onClick={onLogin} className="col-start-2 min-h-11 justify-self-start whitespace-nowrap rounded-full bg-[#7a3a1f] px-4 py-2 text-xs font-semibold text-[#F5F5F2] sm:col-start-3 sm:row-start-1" data-testid="button-error-sign-in">Sign in again</button>
      ) : status !== 429 && (
        <button type="button" onClick={onRetry} className="col-start-2 inline-flex min-h-11 items-center justify-self-start gap-1.5 whitespace-nowrap rounded-full bg-[#7a3a1f] px-4 py-2 text-xs font-semibold text-[#F5F5F2] sm:col-start-3 sm:row-start-1" data-testid="button-retry-research"><RefreshCw className="h-3 w-3 shrink-0" aria-hidden />Try again</button>
      )}
    </div>
  );
}
