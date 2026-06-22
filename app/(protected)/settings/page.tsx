"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { SettingsForm } from "@/components/settings/settings-form";
import { ArrowLeftIcon, SettingsIcon } from "@/components/icons";

export default function SettingsPage() {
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
          <SettingsIcon size={24} className="text-accent" />
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-sm text-muted">
              Configure RAG parameters for your knowledge base
            </p>
          </div>
        </div>
      </div>

      <SettingsForm />
    </div>
  );
}
