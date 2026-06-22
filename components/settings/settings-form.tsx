"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Button,
  Card,
  Chip,
  TextField,
  Label,
  InputGroup,
  NumberField,
  Description,
  RadioGroup,
  Radio,
  Separator,
  Skeleton,
  Spinner,
} from "@heroui/react";
import { motion } from "framer-motion";
import { useSettings, type SettingsValues } from "@/hooks/use-settings";

export function SettingsForm() {
  const { settings, isLoading, isSaving, error, fieldErrors, saved, save } =
    useSettings();

  const [isReindexing, setIsReindexing] = useState(false);
  const [reindexResult, setReindexResult] = useState<string | null>(null);

  const handleReindex = useCallback(async () => {
    setIsReindexing(true);
    setReindexResult(null);
    try {
      const res = await fetch("/api/reindex", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setReindexResult(`Error: ${data.error}`);
      } else if (data.total === 0) {
        setReindexResult("No documents to re-index");
      } else if (data.failed.length > 0) {
        setReindexResult(
          `Re-indexed ${data.total - data.failed.length}/${data.total} documents. Failed: ${data.failed.join(", ")}`,
        );
      } else {
        setReindexResult(`Successfully re-indexed ${data.total} document(s)`);
      }
    } catch {
      setReindexResult("Error: Network error");
    } finally {
      setIsReindexing(false);
    }
  }, []);

  const [form, setForm] = useState<SettingsValues>({
    PROVIDER: "openai",
    OPENAI_API_KEY: "",
    AZURE_AUTH_METHOD: "api_key",
    AZURE_OPENAI_API_KEY: "",
    AZURE_OPENAI_TOKEN: "",
    AZURE_OPENAI_ENDPOINT: "",
    AZURE_OPENAI_API_VERSION: "",
    CHAT_MODEL: "",
    EMBEDDING_MODEL: "",
    TOP_K: "5",
    CHUNK_SIZE: "800",
    CHUNK_OVERLAP: "100",
  });

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  function setField(key: keyof SettingsValues, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await save(form);
  }

  if (isLoading) {
    return (
      <Card className="w-full">
        <Card.Header className="px-6 pt-6 pb-0">
          <Skeleton className="h-6 w-48 rounded-lg" />
        </Card.Header>
        <Card.Content className="space-y-6 px-6 pb-6 pt-4">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </Card.Content>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="w-full">
        <Card.Header className="flex flex-col gap-1 px-6 pt-6 pb-0">
          <h2 className="text-lg font-semibold">Settings</h2>
          <p className="text-sm text-muted">
            Configure provider, models, and retrieval parameters. Changes take
            effect immediately for new requests.
          </p>
        </Card.Header>
        <Card.Content className="px-6 pb-6 pt-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* ── Provider ── */}
            <RadioGroup
              name="provider"
              value={form.PROVIDER}
              onChange={(val) => setField("PROVIDER", val)}
              orientation="horizontal"
            >
              <Label>Provider</Label>
              <Radio value="openai">
                <Radio.Control>
                  <Radio.Indicator />
                </Radio.Control>
                <Radio.Content>
                  <Label>OpenAI</Label>
                </Radio.Content>
              </Radio>
              <Radio value="azure">
                <Radio.Control>
                  <Radio.Indicator />
                </Radio.Control>
                <Radio.Content>
                  <Label>Azure OpenAI</Label>
                </Radio.Content>
              </Radio>
            </RadioGroup>

            {form.PROVIDER === "openai" ? (
              <TextField
                name="openaiApiKey"
                type="password"
                isInvalid={!!fieldErrors.OPENAI_API_KEY}
              >
                <Label>API Key</Label>
                <InputGroup>
                  <InputGroup.Input
                    value={form.OPENAI_API_KEY}
                    onChange={(e) =>
                      setField("OPENAI_API_KEY", e.target.value)
                    }
                  />
                </InputGroup>
                {fieldErrors.OPENAI_API_KEY && (
                  <Description className="text-danger">
                    {fieldErrors.OPENAI_API_KEY}
                  </Description>
                )}
              </TextField>
            ) : (
              <>
                <TextField
                  name="azureEndpoint"
                  isInvalid={!!fieldErrors.AZURE_OPENAI_ENDPOINT}
                >
                  <Label>Endpoint</Label>
                  <InputGroup>
                    <InputGroup.Input
                      placeholder="https://your-resource.openai.azure.com"
                      value={form.AZURE_OPENAI_ENDPOINT}
                      onChange={(e) =>
                        setField("AZURE_OPENAI_ENDPOINT", e.target.value)
                      }
                    />
                  </InputGroup>
                  {fieldErrors.AZURE_OPENAI_ENDPOINT && (
                    <Description className="text-danger">
                      {fieldErrors.AZURE_OPENAI_ENDPOINT}
                    </Description>
                  )}
                </TextField>

                <TextField
                  name="azureApiVersion"
                  isInvalid={!!fieldErrors.AZURE_OPENAI_API_VERSION}
                  className="sm:max-w-[50%]"
                >
                  <Label>API Version</Label>
                  <InputGroup>
                    <InputGroup.Input
                      placeholder="2024-12-01-preview"
                      value={form.AZURE_OPENAI_API_VERSION}
                      onChange={(e) =>
                        setField("AZURE_OPENAI_API_VERSION", e.target.value)
                      }
                    />
                  </InputGroup>
                  {fieldErrors.AZURE_OPENAI_API_VERSION && (
                    <Description className="text-danger">
                      {fieldErrors.AZURE_OPENAI_API_VERSION}
                    </Description>
                  )}
                </TextField>

                <RadioGroup
                  name="azureAuthMethod"
                  value={form.AZURE_AUTH_METHOD}
                  onChange={(val) => setField("AZURE_AUTH_METHOD", val)}
                  orientation="horizontal"
                >
                  <Label>Authentication</Label>
                  <Radio value="api_key">
                    <Radio.Control>
                      <Radio.Indicator />
                    </Radio.Control>
                    <Radio.Content>
                      <Label>API Key</Label>
                    </Radio.Content>
                  </Radio>
                  <Radio value="entra">
                    <Radio.Control>
                      <Radio.Indicator />
                    </Radio.Control>
                    <Radio.Content>
                      <Label>Entra ID Token</Label>
                    </Radio.Content>
                  </Radio>
                </RadioGroup>

                {form.AZURE_AUTH_METHOD === "api_key" ? (
                  <TextField
                    name="azureApiKey"
                    type="password"
                    isInvalid={!!fieldErrors.AZURE_OPENAI_API_KEY}
                  >
                    <Label>API Key</Label>
                    <InputGroup>
                      <InputGroup.Input
                        value={form.AZURE_OPENAI_API_KEY}
                        onChange={(e) =>
                          setField("AZURE_OPENAI_API_KEY", e.target.value)
                        }
                      />
                    </InputGroup>
                    {fieldErrors.AZURE_OPENAI_API_KEY && (
                      <Description className="text-danger">
                        {fieldErrors.AZURE_OPENAI_API_KEY}
                      </Description>
                    )}
                  </TextField>
                ) : (
                  <>
                    <TextField
                      name="azureToken"
                      type="password"
                      isInvalid={!!fieldErrors.AZURE_OPENAI_TOKEN}
                    >
                      <Label>Entra Token</Label>
                      <InputGroup>
                        <InputGroup.Input
                          value={form.AZURE_OPENAI_TOKEN}
                          onChange={(e) =>
                            setField("AZURE_OPENAI_TOKEN", e.target.value)
                          }
                        />
                      </InputGroup>
                      <Description>
                        Tokens expire after ~1 hour — refresh by re-running the
                        commands below
                      </Description>
                      {fieldErrors.AZURE_OPENAI_TOKEN && (
                        <Description className="text-danger">
                          {fieldErrors.AZURE_OPENAI_TOKEN}
                        </Description>
                      )}
                    </TextField>

                    <div className="rounded-lg border border-border bg-surface-secondary px-4 py-3 text-xs leading-relaxed text-muted">
                      <p className="mb-2 font-medium text-foreground">
                        How to get an Entra ID token
                      </p>
                      <p className="mb-2">
                        If your Azure Foundry deployment requires Entra
                        (Azure AD) authentication, obtain a token with the
                        Azure CLI:
                      </p>
                      <pre className="mb-2 overflow-x-auto rounded bg-background px-3 py-2 font-mono text-xs">
{`az login
az account get-access-token \\
  --resource https://cognitiveservices.azure.com \\
  --query accessToken -o tsv`}
                      </pre>
                      <p>
                        Paste the output into the{" "}
                        <span className="font-medium text-foreground">
                          Entra Token
                        </span>{" "}
                        field above.
                      </p>
                    </div>
                  </>
                )}
              </>
            )}

            <Separator />

            {/* ── Models ── */}
            <h3 className="text-sm font-medium text-muted">Models</h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                name="chatModel"
                isRequired
                isInvalid={!!fieldErrors.CHAT_MODEL}
              >
                <Label>Chat Model</Label>
                <InputGroup>
                  <InputGroup.Input
                    value={form.CHAT_MODEL}
                    onChange={(e) => setField("CHAT_MODEL", e.target.value)}
                  />
                </InputGroup>
                {fieldErrors.CHAT_MODEL && (
                  <Description className="text-danger">
                    {fieldErrors.CHAT_MODEL}
                  </Description>
                )}
              </TextField>

              <TextField
                name="embeddingModel"
                isRequired
                isInvalid={!!fieldErrors.EMBEDDING_MODEL}
              >
                <Label>Embedding Model</Label>
                <InputGroup>
                  <InputGroup.Input
                    value={form.EMBEDDING_MODEL}
                    onChange={(e) =>
                      setField("EMBEDDING_MODEL", e.target.value)
                    }
                  />
                </InputGroup>
                <Description>
                  Changing this requires re-ingesting all documents
                </Description>
                {fieldErrors.EMBEDDING_MODEL && (
                  <Description className="text-danger">
                    {fieldErrors.EMBEDDING_MODEL}
                  </Description>
                )}
              </TextField>
            </div>

            <Separator />

            {/* ── Retrieval ── */}
            <h3 className="text-sm font-medium text-muted">Retrieval</h3>

            <div className="grid gap-5 sm:grid-cols-3">
              <NumberField
                name="topK"
                minValue={1}
                maxValue={20}
                step={1}
                value={Number(form.TOP_K)}
                onChange={(val) => setField("TOP_K", String(val))}
                isInvalid={!!fieldErrors.TOP_K}
              >
                <Label>Top K</Label>
                <NumberField.Group>
                  <NumberField.DecrementButton />
                  <NumberField.Input />
                  <NumberField.IncrementButton />
                </NumberField.Group>
                <Description>Documents retrieved per query (1–20)</Description>
                {fieldErrors.TOP_K && (
                  <Description className="text-danger">
                    {fieldErrors.TOP_K}
                  </Description>
                )}
              </NumberField>

              <NumberField
                name="chunkSize"
                minValue={100}
                maxValue={4000}
                step={100}
                value={Number(form.CHUNK_SIZE)}
                onChange={(val) => setField("CHUNK_SIZE", String(val))}
                isInvalid={!!fieldErrors.CHUNK_SIZE}
              >
                <Label>Chunk Size</Label>
                <NumberField.Group>
                  <NumberField.DecrementButton />
                  <NumberField.Input />
                  <NumberField.IncrementButton />
                </NumberField.Group>
                <Description>Characters per chunk (100–4000)</Description>
                {fieldErrors.CHUNK_SIZE && (
                  <Description className="text-danger">
                    {fieldErrors.CHUNK_SIZE}
                  </Description>
                )}
              </NumberField>

              <NumberField
                name="chunkOverlap"
                minValue={0}
                maxValue={1000}
                step={50}
                value={Number(form.CHUNK_OVERLAP)}
                onChange={(val) => setField("CHUNK_OVERLAP", String(val))}
                isInvalid={!!fieldErrors.CHUNK_OVERLAP}
              >
                <Label>Chunk Overlap</Label>
                <NumberField.Group>
                  <NumberField.DecrementButton />
                  <NumberField.Input />
                  <NumberField.IncrementButton />
                </NumberField.Group>
                <Description>Overlap between chunks (0–1000)</Description>
                {fieldErrors.CHUNK_OVERLAP && (
                  <Description className="text-danger">
                    {fieldErrors.CHUNK_OVERLAP}
                  </Description>
                )}
              </NumberField>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" variant="primary" isPending={isSaving}>
                {({ isPending }) => (
                  <>
                    {isPending && <Spinner color="current" size="sm" />}
                    Save Settings
                  </>
                )}
              </Button>

              {saved && (
                <Chip color="success" variant="soft" size="sm">
                  Settings saved
                </Chip>
              )}

              {error && (
                <Chip color="danger" variant="soft" size="sm">
                  {error}
                </Chip>
              )}
            </div>

            <Separator />

            <h3 className="text-sm font-medium text-muted">
              Document Index
            </h3>
            <p className="text-sm text-muted">
              Re-index all uploaded documents using the current embedding model
              and chunking settings. Required after changing the embedding model
              or chunk size/overlap.
            </p>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                isPending={isReindexing}
                onPress={handleReindex}
              >
                {({ isPending }) => (
                  <>
                    {isPending && <Spinner color="current" size="sm" />}
                    Re-index All Documents
                  </>
                )}
              </Button>

              {reindexResult && (
                <Chip
                  color={reindexResult.startsWith("Error") ? "danger" : "success"}
                  variant="soft"
                  size="sm"
                >
                  {reindexResult}
                </Chip>
              )}
            </div>
          </form>
        </Card.Content>
      </Card>
    </motion.div>
  );
}
