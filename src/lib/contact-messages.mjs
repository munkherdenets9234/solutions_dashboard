// Next statuses offered for a contact message, by current status.
export const CONTACT_FLOW = {
  new: ['read'],
  read: ['responded'],
  responded: [],
}

// The address is visitor input: encode it so it cannot add mail headers
// ("a@b.c?bcc=...") to the link.
export function mailtoHref(email) {
  return `mailto:${encodeURIComponent(email).replaceAll('%40', '@')}`
}
