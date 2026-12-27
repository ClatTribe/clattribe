import { whatsappLink } from "./data";

export default function WhatsAppButton() {
  return (
    <a
      className="ct-whatsapp"
      href={whatsappLink("Hello CLATutor, I have a question about CLAT coaching.")}
      target="_blank"
      rel="noopener"
      aria-label="Chat with CLATutor on WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.7-6.1c-.3-.1-1.5-.8-1.8-.9-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.3-.1 3.9a10 10 0 0 0 3.8 3.5c1.9.8 2.7.8 3.6.7.6-.1 1.5-.7 1.8-1.3.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.2-.2Z" />
      </svg>
    </a>
  );
}
