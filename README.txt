MOD/26 — Dark OTP Website

Files:
- index.html
- style.css
- script.js

How to run:
1. Extract the ZIP.
2. Keep all three files in the same folder.
3. Open index.html in a modern browser.

Features:
- Dark responsive design
- Encrypt and decrypt modes
- Alphabet-based modular arithmetic (mod 26)
- Random key generation using browser crypto with rejection sampling
- Manual key auto-adjustment (repeat short keys, trim long keys)
- Letter-by-letter calculation trace

Important:
This is an educational alphabet-based OTP demonstration. Manual key repetition or trimming is a convenience feature and does not provide strict One-Time Pad security. For the theoretical OTP guarantee, use a uniformly random key exactly as long as the message and never reuse it. Input is normalized to uppercase A–Z; spaces, digits and punctuation are removed.
