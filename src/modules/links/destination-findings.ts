// What a failed destination check found: a short label for table cells, a sentence for a link with only a
// default destination, and the predicate that follows the failing destination's name on links with rules.
export const destinationFindings = {
  missing: {
    short: '404',
    sentence: 'Destination not found (404)',
    predicate: 'was not found (404)',
  },
  failing: {
    short: 'Error',
    sentence: 'Destination returns a server error',
    predicate: 'returns a server error',
  },
  unreachable: {
    short: 'Unreachable',
    sentence: 'Destination could not be reached',
    predicate: 'could not be reached',
  },
} as const
