// A visit's device as people read it, with its operating system when known, such as "Mobile, iOS".
export const visitDevice = (visit: { device: string; os: string }) =>
  visit.os ? `${visit.device}, ${visit.os}` : visit.device
