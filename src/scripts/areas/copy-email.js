export function copyEmail() {
  return {
    init() {
      document.getElementById('copy-email-btn').addEventListener('click', () => {
        const email = document.getElementById('email-text').textContent;
        navigator.clipboard.writeText(email).then(() => {
          const status = document.getElementById('copy-status');
          status.textContent = '✓ Copied!';
          setTimeout(() => { status.textContent = '(Copy)'; }, 2500);
        });
      });
    },
  };
}
