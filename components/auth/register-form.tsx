"use client";

import { useState } from "react";
import {
  Button,
  TextField,
  Label,
  Input,
  InputGroup,
  Description,
  FieldError,
  Card,
  Chip,
  Link,
  Spinner,
} from "@heroui/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpenIcon, UserIcon, LockIcon } from "@/components/icons";
import NextLink from "next/link";

export function RegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Registration failed");
        return;
      }

      router.push("/chat");
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-md"
    >
      <Card className="w-full shadow-lg">
        <Card.Header className="flex flex-col items-center gap-2 px-8 pt-8 pb-0">
          <div className="flex items-center gap-2">
            <BookOpenIcon size={32} className="text-accent" />
            <h1 className="text-2xl font-bold">DocChat</h1>
          </div>
          <p className="text-sm text-muted">Create an account to get started</p>
        </Card.Header>
        <Card.Content className="px-8 pb-8 pt-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <TextField name="username" isRequired autoFocus>
              <Label>Username</Label>
              <Description>3-20 characters, letters, numbers, and underscores</Description>
              <InputGroup>
                <InputGroup.Prefix>
                  <UserIcon size={16} className="text-muted" />
                </InputGroup.Prefix>
                <InputGroup.Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </InputGroup>
              <FieldError />
            </TextField>
            <TextField name="password" type="password" isRequired>
              <Label>Password</Label>
              <Description>At least 6 characters</Description>
              <InputGroup>
                <InputGroup.Prefix>
                  <LockIcon size={16} className="text-muted" />
                </InputGroup.Prefix>
                <InputGroup.Input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </InputGroup>
              <FieldError />
            </TextField>
            <TextField name="confirmPassword" type="password" isRequired>
              <Label>Confirm Password</Label>
              <InputGroup>
                <InputGroup.Prefix>
                  <LockIcon size={16} className="text-muted" />
                </InputGroup.Prefix>
                <InputGroup.Input
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </InputGroup>
              <FieldError />
            </TextField>
            {error && (
              <Chip color="danger" variant="soft" size="sm" className="self-start">
                {error}
              </Chip>
            )}
            <Button
              type="submit"
              variant="primary"
              isPending={loading}
              className="mt-1 w-full"
              size="lg"
            >
              {({ isPending }) => (
                <>
                  {isPending && <Spinner color="current" size="sm" />}
                  Create Account
                </>
              )}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-muted">
            Already have an account?{" "}
            <NextLink href="/login" className="link text-sm">
              Sign In
            </NextLink>
          </p>
        </Card.Content>
      </Card>
    </motion.div>
  );
}
