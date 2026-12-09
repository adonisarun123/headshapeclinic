import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4">
      <h1 className="text-3xl">Staff sign in</h1>
      <p className="mt-2 text-muted">The Head Shape Clinic staff console.</p>
      <LoginForm />
    </main>
  );
}
