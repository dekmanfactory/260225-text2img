"use client";

import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const { signOut } = useAuth();
  return <Button onClick={signOut}>Logout</Button>;
}
