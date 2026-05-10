function splitByHeadings(content: string): string[] {
  const sections = content
    .split(/\n(?=#{1,6}\s)/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (sections.length <= 1) {
    return [];
  }

  return sections;
}

function splitByParagraphs(content: string): string[] {
  return content
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function appendChunk(chunks: string[], current: string) {
  const trimmed = current.trim();

  if (!trimmed) {
    return;
  }

  chunks.push(trimmed);
}

export function chunkMarkdown(content: string, maxSize = 4000): string[] {
  const normalized = content.trim();

  if (!normalized) {
    return [];
  }

  if (normalized.length <= maxSize) {
    return [normalized];
  }

  const sections = splitByHeadings(normalized);
  const units = sections.length > 0 ? sections : splitByParagraphs(normalized);

  if (units.length === 0) {
    const chunks: string[] = [];

    for (let i = 0; i < normalized.length; i += maxSize) {
      chunks.push(normalized.slice(i, i + maxSize));
    }

    return chunks;
  }

  const chunks: string[] = [];
  let current = "";

  for (const unit of units) {
    const candidate = current ? `${current}\n\n${unit}` : unit;

    if (candidate.length > maxSize) {
      appendChunk(chunks, current);

      if (unit.length > maxSize) {
        for (let i = 0; i < unit.length; i += maxSize) {
          chunks.push(unit.slice(i, i + maxSize));
        }

        current = "";
      } else {
        current = unit;
      }

      continue;
    }

    current = candidate;
  }

  appendChunk(chunks, current);

  return chunks;
}
