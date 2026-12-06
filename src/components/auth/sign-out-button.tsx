"use client";

import { useRef, useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { useConfirm } from "@/components/providers/confirm-provider";
import { Button, type ButtonProps } from "@/components/ui/button";

interface SignOutButtonProps {
  label?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  formClassName?: string;
  showIcon?: boolean;
  redirectTo?: string;
}

export function SignOutButton({
  label = "Keluar Akun",
  variant = "ghost",
  size = "sm",
  className = "w-full sm:w-auto text-red-600 hover:text-red-700 hover:bg-red-50",
  formClassName = "w-full sm:w-auto",
  showIcon = true,
  redirectTo,
}: SignOutButtonProps) {
  const confirm = useConfirm();
  const formRef = useRef<HTMLFormElement | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const handleClick = async () => {
    const ok = await confirm({
      title: "Keluar dari Akun?",
      description:
        "Data rencana pernikahan Anda tetap tersimpan aman. Anda hanya perlu masuk kembali saat ingin membuka workspace ini lagi.",
      confirmLabel: "Ya, Keluar",
      cancelLabel: "Batal",
      variant: "destructive",
      icon: "logout",
      warningText: null,
    });
    if (!ok) return;

    setSigningOut(true);
    formRef.current?.submit();
  };

  return (
    <form
      ref={formRef}
      action={
        redirectTo
          ? `/auth/signout?next=${encodeURIComponent(redirectTo)}`
          : "/auth/signout"
      }
      method="post"
      className={formClassName}
    >
      <Button
        type="button"
        variant={variant}
        size={size}
        disabled={signingOut}
        onClick={handleClick}
        className={className}
      >
        {signingOut ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          showIcon && <LogOut className="h-3.5 w-3.5" />
        )}
        {signingOut ? "Keluar..." : label}
      </Button>
    </form>
  );
}
