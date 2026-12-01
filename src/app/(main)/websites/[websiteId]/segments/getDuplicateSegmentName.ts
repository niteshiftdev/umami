export interface DuplicateNameFormatters {
  formatCopy: (name: string) => string;
  formatNumberedCopy: (name: string, n: number | string) => string;
}

const DEFAULT_FORMATTERS: DuplicateNameFormatters = {
  formatCopy: name => `${name} (copy)`,
  formatNumberedCopy: (name, n) => `${name} (copy ${n})`,
};

const BASE_TOKEN = '__UMAMI_BASE_NAME__';
const NUM_TOKEN = '__UMAMI_COPY_NUM__';

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripCopySuffix(name: string, formatters: DuplicateNameFormatters) {
  const numberedTemplate = escapeRegExp(formatters.formatNumberedCopy(BASE_TOKEN, NUM_TOKEN))
    .replace(BASE_TOKEN, '(.*)')
    .replace(NUM_TOKEN, '([1-9]\\d*)');
  const numberedMatch = new RegExp(`^${numberedTemplate}$`).exec(name);

  if (numberedMatch) {
    return numberedMatch[1];
  }

  const copyTemplate = escapeRegExp(formatters.formatCopy(BASE_TOKEN)).replace(BASE_TOKEN, '(.*)');
  const copyMatch = new RegExp(`^${copyTemplate}$`).exec(name);

  if (copyMatch) {
    return copyMatch[1];
  }

  return name;
}

export function getDuplicateSegmentName(
  name: string,
  existingNames: string[],
  formatters: DuplicateNameFormatters = DEFAULT_FORMATTERS,
) {
  const base = stripCopySuffix(name, formatters);
  const existingSet = new Set(existingNames);
  const plainCopy = formatters.formatCopy(base);

  if (!existingSet.has(plainCopy)) {
    return plainCopy;
  }

  const baseNumberedPattern = escapeRegExp(formatters.formatNumberedCopy(base, NUM_TOKEN)).replace(
    NUM_TOKEN,
    '([1-9]\\d*)',
  );
  const baseNumberedRegex = new RegExp(`^${baseNumberedPattern}$`);

  let highest = 1;

  for (const existing of existingNames) {
    const match = baseNumberedRegex.exec(existing);

    if (match) {
      const num = Number.parseInt(match[1], 10);

      if (num > highest) {
        highest = num;
      }
    }
  }

  return formatters.formatNumberedCopy(base, highest + 1);
}
