import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
          403 Forbidden
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your current role or seller approval status does not allow viewing this page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Back to Home
          </Link>
          <Link
            href="/dashboard/user"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            My Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}