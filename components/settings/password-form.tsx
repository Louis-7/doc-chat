"use client";

import { useState } from "react";
import {
  Button,
  Card,
  Chip,
  TextField,
  Label,
  InputGroup,
  Description,
  Spinner,
} from "@heroui/react";
import { motion } from "framer-motion";

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    setIsSaving(true);

    try {
      const res = await fetch("/api/auth/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Update failed");
        return;
      }

      setSaved(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Network error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <Card className="w-full">
        <Card.Header className="flex flex-col gap-1 px-6 pt-6 pb-0">
          <h2 className="text-lg font-semibold">Change Password</h2>
          <p className="text-sm text-muted">
            Update your account password.
          </p>
        </Card.Header>
        <Card.Content className="px-6 pb-6 pt-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <TextField name="currentPassword" type="password" isRequired>
              <Label>Current Password</Label>
              <InputGroup>
                <InputGroup.Input
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </InputGroup>
            </TextField>

            <TextField name="newPassword" type="password" isRequired>
              <Label>New Password</Label>
              <InputGroup>
                <InputGroup.Input
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </InputGroup>
              <Description>Minimum 6 characters</Description>
            </TextField>

            <TextField name="confirmPassword" type="password" isRequired>
              <Label>Confirm New Password</Label>
              <InputGroup>
                <InputGroup.Input
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </InputGroup>
            </TextField>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" variant="primary" isPending={isSaving}>
                {({ isPending }) => (
                  <>
                    {isPending && <Spinner color="current" size="sm" />}
                    Update Password
                  </>
                )}
              </Button>

              {saved && (
                <Chip color="success" variant="soft" size="sm">
                  Password updated
                </Chip>
              )}

              {error && (
                <Chip color="danger" variant="soft" size="sm">
                  {error}
                </Chip>
              )}
            </div>
          </form>
        </Card.Content>
      </Card>
    </motion.div>
  );
}
