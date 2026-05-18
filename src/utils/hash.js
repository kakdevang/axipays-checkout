export async function generateHash(cardNumber, email) {
  const clean = cardNumber.replace(/\s+/g, '');
  const first6 = clean.slice(0, 6);
  const last4 = clean.slice(-4);
  const combined = first6 + last4;
  const reversed = combined.split('').reverse().join('');
  const reversedEmail = email.split('').reverse().join('');
  const message = (reversedEmail + 'AXIPAYS' + reversed).toUpperCase();
  const secretKey = 'AXI2026';

  const encoder = new TextEncoder();
  const keyData = encoder.encode(secretKey);
  const messageData = encoder.encode(message);

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw', keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false, ['sign']
  );
  const signature = await window.crypto.subtle.sign('HMAC', cryptoKey, messageData);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}
