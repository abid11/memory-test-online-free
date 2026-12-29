import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { CONTACT_EMAIL } from '../types/memory';

export function ContactPage() {
  const [subject, setSubject] = useState('Feedback about Memory Test');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject.trim() || 'Memory Test Inquiry'
  )}&body=${encodeURIComponent(message.trim())}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="py-10 sm:py-14 max-w-2xl mx-auto space-y-8">
      <header>
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-2">
          Contact
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Get in Touch
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Have a bug report, accessibility suggestion, editorial correction, or idea for a new memory test mode? Reach out directly via email. Because this app has no backend server, messages open in your own email app.
        </p>
      </header>

      {/* Direct email card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">Direct email</div>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white hover:text-sky-700 dark:hover:text-sky-400 break-all"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={copyEmail}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copy Address
            </>
          )}
        </button>
      </div>

      {/* Compose mailto message */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Draft an Email Message
        </h2>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:border-sky-600 dark:focus:border-sky-400"
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your feedback, bug report, or question..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-600 dark:focus:border-sky-400 resize-y"
          />
        </div>

        <a
          href={mailtoHref}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          Open in Email App
        </a>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Note: We cannot provide personal medical advice or interpret scores for clinical purposes.
        </p>
      </div>
    </div>
  );
}
