// "jane.doe", "jane_doe" and "jane-doe" all read as "Jane Doe".
export const titleCaseLabel = (label: string) =>
  label
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
