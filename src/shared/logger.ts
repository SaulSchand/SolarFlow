type Level = "info" | "warn" | "error";

function normalize(value: unknown): unknown {
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
    };
  }

  if (Array.isArray(value)) {
    return value.map(normalize);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, normalize(entry)]),
    );
  }

  return value;
}

export function logServerEvent(level: Level, event: string, details?: Record<string, unknown>) {
  const normalizedDetails = details ? (normalize(details) as Record<string, unknown>) : {};
  const payload = {
    level,
    event,
    timestamp: new Date().toISOString(),
    ...normalizedDetails,
  };

  const line = `[solarflow:${event}] ${JSON.stringify(payload)}`;

  if (level === "error") {
    console.error(line);
    return;
  }

  if (level === "warn") {
    console.warn(line);
    return;
  }

  console.info(line);
}
