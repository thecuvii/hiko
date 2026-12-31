// A UTM value the model proposed: lowercase, hyphenated and at most 60 characters.
export const suggestedValue = (value: string) => value.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 60)
