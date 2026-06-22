"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { PasswordForm } from "@/components/settings/password-form";
import { ArrowLeftIcon, UserIcon } from "@/components/icons";

export default function AccountPage() {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Button
          isIconOnly
          variant="ghost"
          onPress={() => router.push("/chat")}
        >
          <ArrowLeftIcon size={20} />
        </Button>
        <div className="flex items-center gap-2">
          <UserIcon size={24} className="text-accent" />
          <div>
            <h1 className="text-2xl font-bold">Account</h1>
            <p className="text-sm text-muted">
              Manage your account settings
            </p>
          </div>
        </div>
      </div>

      <PasswordForm />
    </div>
  );
}
