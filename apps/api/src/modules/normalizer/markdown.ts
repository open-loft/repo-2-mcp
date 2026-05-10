const FENCED_BLOCK_REGEX = /```[\s\S]*?```/g;

export function normalizeMarkdown(content: string): string {
  return content
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, "  ")
    .replace(FENCED_BLOCK_REGEX, (value) => {
      if (value.length <= 1200) {
        return value;
      }

      return `${value.slice(0, 1150)}\n...\n\`\`\``;
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
