"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { useAuth } from "@/contexts/auth-context";
import { LogoutButton } from "./logout-button";

export function AuthButton() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex gap-2">
        <Button size="sm" variant={"outline"} disabled>
          Loading...
        </Button>
      </div>
    );
  }

  return user ? (
    <div className="flex items-center gap-4">
      Hey, {user.email}!
      <LogoutButton />
    </div>
  ) : (
    <div className="flex gap-2">
      <Button asChild size="sm" variant={"outline"}>
        <Link href="/auth">Sign in</Link>
      </Button>
      <Button asChild size="sm" variant={"default"}>
        <Link href="/auth">Sign up</Link>
      </Button>
    </div>
  );
}
