// Typed replacements for the former String.prototype extensions.

export function strip(value: string, char: string): string {
  let i = 0;
  let j = value.length - 1;
  while (value[i] === char) i++;
  while (value[j] === char) j--;
  return value.slice(i, j + 1);
}

export function count(value: string, char: string): number {
  let result = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === char) result++;
  }
  return result;
}
