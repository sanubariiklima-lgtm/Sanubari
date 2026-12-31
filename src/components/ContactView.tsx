import React, { useState } from 'react';
import { Check, Send } from 'lucide-react';
import { ContactMessage, SiteSettings } from '../types';

interface ContactViewProps {
  settings: SiteSettings;
  messages: ContactMessage[];
  onSendMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => void;
}

export const ContactView: React.FC<ContactViewProps> = ({
  settings,
  messages,
  onSendMessage,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Mohon lengkapi nama, alamat surel, dan isi pesan Anda.');
      return;
    }
    if (!email.includes('@')) {
      setError('Mohon masukkan alamat surel yang valid.');
      return;
    }

    onSendMessage({ name, email, subject, message });
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-8 animate-page-settle">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="text-[13px] text-[#6E675D] dark:text-[#9D9387] mb-4">
            Korespondensi
          </p>
          <h1 className="font-serif text-[clamp(2.2rem,4vw,3.1rem)] font-medium leading-[1.12] text-[#1F1D1A] dark:text-[#EDE7DD]">
            Kirim sebuah pesan
          </h1>
          <p className="mt-5 text-[15px] leading-[1.85] text-[#4B463F] dark:text-[#C7BEB2] max-w-[42ch]">
            Bila ada tulisan yang memantik pikiran, rekomendasi buku yang ingin
            dibagikan, ajakan berdiskusi, atau sekadar sapaan hangat, silakan
            meninggalkan catatan melalui formulir di samping.
          </p>

          <div className="mt-10 pt-8 border-t border-[#E2DBD0] dark:border-[#342F2A] space-y-4 text-[14px] text-[#4B463F] dark:text-[#C7BEB2]">
            <div>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-0.5">
                Pengelola
              </p>
              <p>{settings.ownerName}</p>
            </div>
            <div>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-0.5">
                Surel
              </p>
              <p>{settings.contactEmail}</p>
            </div>
            <div>
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] mb-0.5">
                Waktu membalas
              </p>
              <p>{settings.contactReplyNote}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted && (
            <div className="mb-8 px-5 py-4 rounded-sm bg-[#F3EEE6] dark:bg-[#1F1C19] border border-[#C8BAA5] dark:border-[#4D4236] flex items-start gap-3">
              <Check
                className="w-5 h-5 text-[#5C4936] dark:text-[#C9B296] shrink-0 mt-0.5"
                strokeWidth={1.8}
              />
              <div>
                <p className="font-serif text-[17px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                  Terima kasih, pesan Anda telah tersimpan.
                </p>
                <p className="text-[13px] text-[#4B463F] dark:text-[#C7BEB2] mt-0.5">
                  Pesan juga dapat ditinjau di tab Pesan pada halaman Administrator.
                </p>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-[#F3EEE6]/80 dark:bg-[#1F1C19] border border-[#E2DBD0] dark:border-[#342F2A] rounded-sm p-6 sm:p-9 space-y-6"
          >
            {error && (
              <p className="text-[13px] text-[#8A3B2B] dark:text-[#E29A8B]">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[13px] text-[#4B463F] dark:text-[#C7BEB2] mb-2"
                >
                  Nama
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="Nama lengkap atau sapaan"
                  className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[13px] text-[#4B463F] dark:text-[#C7BEB2] mb-2"
                >
                  Alamat Surel
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="nama@contoh.id"
                  className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-[13px] text-[#4B463F] dark:text-[#C7BEB2] mb-2"
              >
                Perihal (opsional)
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Misalnya: Tanggapan esai atau rekomendasi buku"
                className="w-full px-3.5 py-2.5 text-[14px] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[13px] text-[#4B463F] dark:text-[#C7BEB2] mb-2"
              >
                Pesan
              </label>
              <textarea
                id="contact-message"
                rows={6}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Tuliskan pesan Anda di sini…"
                className="w-full px-3.5 py-3 text-[15px] leading-[1.7] rounded-sm bg-[#FAF7F2] dark:bg-[#171513] border border-[#E2DBD0] dark:border-[#342F2A] text-[#1F1D1A] dark:text-[#EDE7DD] placeholder:text-[#9D9387]/80 focus:outline-none focus:border-[#5C4936] dark:focus:border-[#C9B296] resize-y"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium rounded-md bg-[#1F1D1A] text-[#FAF7F2] hover:bg-[#3A352F] dark:bg-[#EDE7DD] dark:text-[#171513] dark:hover:bg-[#DDD4C7] transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>Kirim Pesan</span>
              </button>
            </div>
          </form>

          {messages.length > 0 && (
            <div className="mt-12 pt-8 border-t border-[#E2DBD0] dark:border-[#342F2A]">
              <h2 className="font-serif text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD] mb-4">
                Riwayat Pesan Terkirim
              </h2>
              <div className="divide-y divide-[#E2DBD0] dark:divide-[#342F2A]">
                {messages.map((msg) => (
                  <div key={msg.id} className="py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px] text-[#6E675D] dark:text-[#9D9387]">
                      <span className="font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                        {msg.subject}
                      </span>
                      <span className="font-serif italic">{msg.sentAt}</span>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-[1.7] text-[#4B463F] dark:text-[#C7BEB2]">
                      {msg.message}
                    </p>
                    <p className="mt-1 text-[12px] text-[#6E675D] dark:text-[#9D9387]">
                      Dari {msg.name} · {msg.email}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
