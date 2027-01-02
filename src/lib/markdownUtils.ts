export function isSafeHref(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function splitBareUrlTrailing(rawUrl: string): {url: string; trailing: string} {
  let url = rawUrl;
  let trailing = '';

  while (url.length > 0) {
    const last = url[url.length - 1];
    if (last === '.' || last === ',' || last === ';' || last === ':' || last === '!' || last === '?') {
      trailing = last + trailing;
      url = url.slice(0, -1);
      continue;
    }
    if (last === ')') {
      const openCount = (url.match(/\(/g) ?? []).length;
      const closeCount = (url.match(/\)/g) ?? []).length;
      if (closeCount > openCount) {
        trailing = last + trailing;
        url = url.slice(0, -1);
        continue;
      }
    }
    break;
  }

  return {url, trailing};
}

/**
 * Formats long GitHub compare URLs cleanly so version tags never break mid-token.
 */
export function formatBareUrlLabel(url: string): {label: string; isCompare: boolean} {
  const compareMatch = url.match(
    /^https?:\/\/github\.com\/[^/]+\/[^/]+\/compare\/([^\s?#]+)$/,
  );
  if (compareMatch) {
    const range = compareMatch[1].replace('...', ' to ');
    return {label: `Compare changes (${range})`, isCompare: true};
  }
  return {label: url, isCompare: false};
}
