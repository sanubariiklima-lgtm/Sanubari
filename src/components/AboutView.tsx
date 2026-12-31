import React from 'react';
import { ABOUT_READINGS, ABOUT_TOPICS, EDITORIAL_IMAGES } from '../data/seed';
import { PageRoute } from '../types';
import { EditorialImage } from './EditorialImage';

interface AboutViewProps {
  onNavigate: (route: PageRoute) => void;
  articleCount: number;
  noteCount: number;
}

export const AboutView: React.FC<AboutViewProps> = ({
  onNavigate,
  articleCount,
  noteCount,
}) => {
  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-8 animate-page-settle">
      {/* Intro Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start pb-16 border-b border-[#E2DBD0] dark:border-[#342F2A]">
        <div className="lg:col-span-5">
          <EditorialImage
            src={EDITORIAL_IMAGES.readingCorner}
            alt="Sudut baca pribadi dengan tumpukan buku bersampul linen krem dan vas keramik di atas bangku kayu tua"
            fallbackTitle="Sudut baca Ruang Kata"
            className="w-full aspect-[3/4] rounded-sm border border-[#E2DBD0] dark:border-[#342F2A]"
          />
          <p className="mt-3 font-serif italic text-[13px] text-[#6E675D] dark:text-[#9D9387]">
            Sudut kecil tempat membaca, mengamati, dan menyusun kembali pikiran.
          </p>
        </div>

        <div className="lg:col-span-7 lg:pt-4">
          <p className="text-[13px] text-[#6E675D] dark:text-[#9D9387] mb-4">
            Tentang Ruang Kata
          </p>
          <h1 className="font-serif text-[clamp(2.2rem,4vw,3.1rem)] font-medium leading-[1.15] text-[#1F1D1A] dark:text-[#EDE7DD]">
            Mengabadikan pikiran dan perjalanan intelektual melalui tulisan.
          </h1>

          <div className="mt-7 space-y-5 text-[16px] leading-[1.85] text-[#4B463F] dark:text-[#C7BEB2] max-w-[60ch]">
            <p>
              Ruang Kata lahir dari kebutuhan sederhana: memiliki sebuah tempat di
              dunia digital yang terasa seperti buku catatan pribadi di atas meja
              kayu—sunyi, hangat, rapi, dan bebas dari desakan untuk selalu tampil
              keras.
            </p>
            <p>
              Saya senang membaca, memperhatikan percakapan sehari-hari, serta
              mencatat pertanyaan-pertanyaan yang belum segera memiliki jawaban.
              Website ini adalah arsip dari perjalanan itu: tempat refleksi
              kehidupan, gagasan pendidikan, pengamatan psikologi, opini, dan esai
              pendek disimpan dengan jujur.
            </p>
            <p>
              Menulis bagi saya bukan cara untuk terlihat paling tahu, melainkan
              latihan untuk berpikir lebih jernih dan mendengar lebih teliti.
              Semoga siapa pun yang singgah di sini menemukan satu kalimat atau
              satu gagasan yang menemani harinya dengan tenang.
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-[#E2DBD0] dark:border-[#342F2A] flex flex-wrap gap-10 text-[14px]">
            <div>
              <p className="font-serif text-[28px] text-[#1F1D1A] dark:text-[#EDE7DD] tabular-nums">
                {articleCount}
              </p>
              <p className="text-[#6E675D] dark:text-[#9D9387] mt-0.5">
                Tulisan tersimpan
              </p>
            </div>
            <div>
              <p className="font-serif text-[28px] text-[#1F1D1A] dark:text-[#EDE7DD] tabular-nums">
                {noteCount}
              </p>
              <p className="text-[#6E675D] dark:text-[#9D9387] mt-0.5">
                Catatan singkat
              </p>
            </div>
            <div>
              <p className="font-serif text-[28px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                6
              </p>
              <p className="text-[#6E675D] dark:text-[#9D9387] mt-0.5">
                Kategori utama
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Topics of Inquiry */}
      <section className="py-16 border-b border-[#E2DBD0] dark:border-[#342F2A]">
        <h2 className="font-serif text-[28px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD] mb-8">
          Tema yang Sering Disinggahi
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-8">
          {ABOUT_TOPICS.map((topic, idx) => (
            <div
              key={topic.title}
              className="pb-6 border-b border-[#E2DBD0]/80 dark:border-[#342F2A]"
            >
              <p className="text-[12px] text-[#6E675D] dark:text-[#9D9387] tabular-nums mb-1.5">
                0{idx + 1}.
              </p>
              <h3 className="font-serif text-[21px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
                {topic.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.75] text-[#4B463F] dark:text-[#C7BEB2]">
                {topic.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Reading Shelf */}
      <section className="pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="font-serif text-[28px] font-medium text-[#1F1D1A] dark:text-[#EDE7DD]">
              Rak Bacaan
            </h2>
            <p className="mt-2 text-[14px] leading-[1.75] text-[#6E675D] dark:text-[#9D9387]">
              Beberapa buku yang banyak memengaruhi cara pandang, ritme bahasa,
              dan semangat kesederhanaan di Ruang Kata.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="mt-6 editorial-link text-[14px] text-[#5C4936] dark:text-[#C9B296] hover:text-[#1F1D1A] dark:hover:text-[#EDE7DD] cursor-pointer"
            >
              Rekomendasikan sebuah buku
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E2DBD0] dark:divide-[#342F2A] border-t border-[#E2DBD0] dark:border-[#342F2A] lg:border-t-0">
            {ABOUT_READINGS.map((book) => (
              <div key={book.title} className="py-5 first:pt-0">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <h3 className="font-serif italic text-[20px] text-[#1F1D1A] dark:text-[#EDE7DD]">
                    {book.title}
                  </h3>
                  <span className="text-[13px] text-[#6E675D] dark:text-[#9D9387]">
                    {book.author}
                  </span>
                </div>
                <p className="mt-1.5 text-[14px] leading-[1.7] text-[#4B463F] dark:text-[#C7BEB2]">
                  {book.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
