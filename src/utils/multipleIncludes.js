export function multipleIncludes(value, list) {
  // Takes a value as a string and a list of strings
  //Returns true if at least one of the list's items is in the value
  return list.some((item) => value.includes(item));
}
