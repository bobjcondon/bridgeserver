import { Button } from "@/components/ui/button";

// Placeholder home page. The real landing page is Step 1 of Docs/Techstack.md.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Bridge Club</h1>
      <p className="max-w-md text-lg text-muted-foreground">
        Duplicate bridge games, members and results. Coming soon.
      </p>
      <Button disabled>Member login (coming soon)</Button>
    </main>
  );
}
