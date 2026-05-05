export function CountCharacterRepetitions(string, target) {
  let count = 0;
  for (const character of string) {
    if (character === target) count++;
  }
  return count;
}
