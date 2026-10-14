export function formatToE164US(phoneInput: string): string {
  if (!phoneInput) return '';
  
  // Strip all non-digit characters
  const digits = phoneInput.replace(/\D/g, '');

  // If it's already 11 digits starting with 1 (e.g., 12404255554)
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`;
  }

  // If it's a standard 10-digit US number (e.g., 2404255554)
  if (digits.length === 10) {
    return `+1${digits}`;
  }

  // Fallback for custom or international numbers
  return `+${digits}`;
}