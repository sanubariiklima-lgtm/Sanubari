import { Article, Note, ReadingBook, SiteSettings } from '../types';

export const EDITORIAL_IMAGES = {
  heroDesk: '/src/assets/images/hero_journal_desk_1798687836970.jpg',
  quietLibrary: '/src/assets/images/essay_quiet_library_1798687836897.jpg',
  morningWindow: '/src/assets/images/essay_morning_window_1798687837636.jpg',
  openNotebook: '/src/assets/images/essay_open_notebook_1798687838524.jpg',
  readingCorner: '/src/assets/images/about_reading_corner_1798687837652.jpg',
};

export const COVER_IMAGE_PRESETS = [
  { label: 'Tanpa gambar sampul', value: '' },
  { label: 'Perpustakaan tenang', value: EDITORIAL_IMAGES.quietLibrary },
  { label: 'Buku & pena di atas meja', value: EDITORIAL_IMAGES.openNotebook },
  { label: 'Bayangan jendela pagi', value: EDITORIAL_IMAGES.morningWindow },
  { label: 'Meja tulis linen', value: EDITORIAL_IMAGES.heroDesk },
  { label: 'Sudut baca vertikal', value: EDITORIAL_IMAGES.readingCorner },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'Sanubari Reka',
  tagline: 'Merangkai yang dialami, memaknai yang terjadi.',
  heroEyebrow: 'Jurnal Pribadi & Ruang Menulis Digital',
  heroIntro:
    'Sanubari Reka adalah ruang untuk menuangkan berbagai pengalaman, perjalanan, pemikiran, pandangan, dan gagasan tentang hal-hal yang dijumpai dalam kehidupan ke dalam tulisan.',
  heroImage: EDITORIAL_IMAGES.heroDesk,
  heroImageAlt:
    'Meja tulis kayu hangat di samping jendela berhias tirai linen dengan buku catatan terbuka dan secangkir teh',
  ownerName: 'Sanubari Reka',
  contactEmail: 'halo@sanubarireka.id',
  contactReplyNote: 'Biasanya dalam beberapa hari yang tenang.',
  footerDescription:
    'Sanubari Reka adalah ruang untuk menuangkan berbagai pengalaman, perjalanan, pemikiran, pandangan, dan gagasan tentang hal-hal yang dijumpai dalam kehidupan ke dalam tulisan.',
  footerClosing: 'Terima kasih telah singgah dan membaca.',
  aboutHeadline: 'Merangkai yang dialami, memaknai yang terjadi.',
  aboutBody:
    'Sanubari Reka adalah ruang untuk menuangkan berbagai pengalaman, perjalanan, pemikiran, pandangan, dan gagasan tentang hal-hal yang dijumpai dalam kehidupan ke dalam tulisan.\n\nDi sini, setiap tulisan menjadi cara untuk merekam apa yang pernah dialami, memaknai apa yang sedang terjadi, dan membagikan sudut pandang secara jujur dan tenang.',
  aboutImage: EDITORIAL_IMAGES.readingCorner,
  aboutImageCaption:
    'Sudut kecil tempat membaca, mengamati, dan menyusun kembali pikiran.',
  homeLatestCount: 5,
  showPopularSection: true,
  showNotesPreview: true,
};

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-1',
    slug: 'seni-melambat-di-tengah-riuh-informasi',
    title: 'Seni Melambat di Tengah Riuh Informasi',
    category: 'Esai',
    publishedAt: '2026-12-22',
    dateLabel: '22 Desember 2026',
    readingTime: '6 menit baca',
    summary:
      'Tentang bagaimana jeda kecil sebelum bereaksi, membaca satu halaman secara utuh, dan memberi ruang bagi pikiran untuk mengendap menjadi bentuk perlawanan yang sunyi.',
    pullQuote:
      'Tidak semua yang cepat layak dikejar; beberapa pengertian hanya tumbuh ketika kita berani duduk diam sedikit lebih lama.',
    tags: ['Kesadaran', 'Membaca', 'Ritme Hidup'],
    coverImage: EDITORIAL_IMAGES.quietLibrary,
    coverCaption: 'Sudut baca tenang di sore hari — tempat gagasan panjang menemukan bentuknya.',
    featured: true,
    isLead: true,
    baseViews: 428,
    paragraphs: [
      'Pagi ini saya menyadari betapa sering tangan bergerak lebih cepat daripada perhatian. Sebelum secangkir teh sempat hangat di telapak, puluhan judul berita dan potongan opini sudah melintas di layar, masing-masing meminta sedikit rasa cemas atau sedikit persetujuan. Rasanya seperti berjalan di pasar yang ramai sejak detik pertama mata terbuka.',
      'Di tengah arus seperti itu, melambat bukan lagi kemewahan yang menunggu akhir pekan. Ia menjadi semacam latihan kesadaran yang harus diusahakan secara sengaja. Ketika kita membaca satu bab buku tanpa berpindah jendela, atau menulis tiga paragraf dengan tangan sebelum membuka gawai, ritme batin perlahan kembali ke ukuran manusiawi.',
      'Pemikiran yang jernih jarang lahir dari keterburu-buruan. Sama seperti endapan dalam segelas air yang baru turun setelah gelas diletakkan, sebuah gagasan memerlukan waktu tenang untuk memisahkan mana yang sekadar gema dari luar dan mana yang sungguh-sungguh berasal dari pengamatan kita sendiri.',
      'Barangkali itu sebabnya ruang tulis pribadi tetap terasa relevan. Bukan untuk menambah kebisingan di internet, melainkan untuk membangun sebuah meja kayu imajiner di mana kata-kata boleh disusun perlahan, diperiksa ulang keesokan harinya, dan dibiarkan hidup sesuai kecepatannya sendiri.',
      'Kita tidak perlu tahu segalanya hari ini. Kadang cukup mengenal satu pertanyaan dengan jujur, membawanya berjalan-jalan di sepanjang minggu, dan menuliskan jawabannya ketika ia mulai matang.',
    ],
  },
  {
    id: 'art-2',
    slug: 'mencatat-agar-tidak-kehilangan-diri-sendiri',
    title: 'Mencatat Agar Tidak Kehilangan Jejak Diri Sendiri',
    category: 'Refleksi',
    publishedAt: '2026-12-14',
    dateLabel: '14 Desember 2026',
    readingTime: '5 menit baca',
    summary:
      'Buku catatan lama bukan sekadar arsip kejadian, melainkan cermin perjalanan cara pandang yang berubah dari musim ke musim.',
    pullQuote:
      'Menulis bukan cara membuktikan bahwa kita tahu, melainkan cara melihat apa yang sebenarnya kita rasakan.',
    tags: ['Jurnal', 'Ingatan', 'Refleksi'],
    coverImage: EDITORIAL_IMAGES.openNotebook,
    coverCaption: 'Halaman bertekstur kertas dan pena tinta — saksi percakapan paling jujur dengan diri sendiri.',
    featured: true,
    baseViews: 365,
    paragraphs: [
      'Beberapa hari lalu saya membuka kembali buku catatan tiga tahun silam. Ada kalimat-kalimat yang kini membuat saya tersenyum kecil karena tampak begitu cemas terhadap hal-hal yang ternyata selesai dengan sendirinya. Ada pula satu baris pendek yang justru terasa sangat relevan hari ini, seolah saya di masa lalu sedang menitipkan pesan kecil untuk saya di masa sekarang.',
      'Ingatan manusia sangat piawai menyunting cerita. Ia cenderung memperbesar kegagalan yang baru terjadi dan menghaluskan perjalanan panjang yang sudah dilewati. Jurnal tertulis menolak penyuntingan sepihak itu. Ia menjaga bentuk asli dari sebuah hari: keraguannya, rasa syukurnya, dan pertanyaan kecil yang belum terjawab.',
      'Dalam tradisi menulis pribadi, kejujuran jauh lebih berharga daripada keindahan kalimat. Kita tidak sedang menulis untuk dinilai oleh seorang editor yang duduk di seberang meja. Cukup menuliskan apa yang sungguh ada, dengan suara yang wajar dan tidak dibuat-buat.',
      'Ketika kebiasaan ini dipelihara, menulis berubah menjadi bentuk persahabatan jangka panjang dengan diri sendiri. Di hari-hari yang bising, halaman kosong selalu menyediakan telinga yang sabar.',
    ],
  },
  {
    id: 'art-3',
    slug: 'tentang-jeda-antara-tahu-dan-mengerti',
    title: 'Tentang Jeda Antara Tahu dan Mengerti',
    category: 'Pendidikan',
    publishedAt: '2026-12-03',
    dateLabel: '3 Desember 2026',
    readingTime: '5 menit baca',
    summary:
      'Mengapa akses terhadap informasi yang berlimpah tidak otomatis melahirkan kebijaksanaan, dan bagaimana proses belajar sejati menuntut dialog batin.',
    pullQuote:
      'Belajar yang sejati dimulai ketika sebuah konsep tidak lagi berhenti di catatan, melainkan mulai mengubah cara kita memandang sekitar.',
    tags: ['Belajar', 'Literasi', 'Pendidikan'],
    coverImage: EDITORIAL_IMAGES.morningWindow,
    coverCaption: 'Bayangan dedaunan di dinding plester hangat — ruang belajar paling tenang sering kali berada di dekat jendela.',
    featured: true,
    baseViews: 294,
    paragraphs: [
      'Hari ini kita tidak kekurangan jawaban. Dalam hitungan detik, definisi sebuah teori atau ringkasan buku setebal empat ratus halaman sudah tersedia di ujung jari. Namun ada perbedaan yang sunyi sekaligus besar antara mengetahui sesuatu secara verbal dan sungguh-sungguh mengertinya.',
      'Mengetahui hanya meminta kita mengulang. Mengerti menuntut kita mengalami, menguji, menghubungkan satu ide dengan realitas keseharian, bahkan berani salah tafsir sebelum menemukan terang yang lebih jernih. Di ruang kelas maupun di meja belajar pribadi, proses ini tidak dapat dipadatkan menjadi hafalan singkat.',
      'Pendidikan yang memanusiakan memberi ruang bagi rasa heran. Ketika seseorang diizinkan bertanya tanpa tergesa-gesa dinilai, rasa ingin tahu berubah dari kewajiban menjadi kesenangan seumur hidup. Buku pun tidak lagi dibaca sekadar untuk mengejar angka, melainkan sebagai percakapan lintas generasi.',
      'Pada akhirnya, ukuran seorang pembelajar bukan terletak pada seberapa banyak istilah yang mampu ia sebutkan, melainkan seberapa tenang dan rendah hati ia ketika berhadapan dengan hal yang belum diketahuinya.',
    ],
  },
  {
    id: 'art-4',
    slug: 'mengenali-lelah-yang-tidak-tampak',
    title: 'Mengenali Lelah yang Tidak Tampak di Permukaan',
    category: 'Psikologi',
    publishedAt: '2026-11-24',
    dateLabel: '24 November 2026',
    readingTime: '6 menit baca',
    summary:
      'Kelelahan emosional sering kali bersembunyi di balik kesibukan yang tampak produktif. Bagaimana mendengarkan isyarat halus sebelum ia membesar.',
    pullQuote:
      'Istirahat bukanlah hadiah setelah seluruh daftar selesai; ia bagian dari cara menjaga agar langkah tetap utuh.',
    tags: ['Kesehatan Batin', 'Kesadaran', 'Jeda'],
    baseViews: 312,
    paragraphs: [
      'Kita mudah mengenali lelah fisik: pundak yang kaku, mata yang berat, atau napas yang pendek setelah berjalan jauh. Namun kelelahan pikiran kerap menyamar dengan lebih halus. Ia hadir sebagai rasa mudah tersinggung pada hal kecil, kesulitan memulai paragraf sederhana, atau keinginan aneh untuk menunda pekerjaan yang sebenarnya kita sukai.',
      'Dalam budaya yang mengagungkan kesibukan konstan, diam sering disalahartikan sebagai kemalasan. Padahal, kapasitas perhatian manusia memiliki batas yang nyata. Memaksa diri tetap berlari ketika tangki energi batin telah menipis hanya membuat kualitas kehadiran kita menurun bagi diri sendiri maupun orang-orang terdekat.',
      'Langkah pertama memulihkan diri justru sangat sederhana: mengakui dengan jujur bahwa hari ini tenaga kita tidak penuh. Tidak perlu meromantisasi kelelahan, tidak pula merasa bersalah karenanya. Mengurangi beban satu hari, berjalan kaki tanpa mendengarkan apa pun, atau berbicara jujur dengan seorang teman dekat sering kali lebih memulihkan daripada segudang kiat produktivitas.',
      'Merawat pikiran bukanlah proyek besar yang menunggu waktu sempurna. Ia dibangun dari pilihan-pilihan kecil yang lembut setiap hari.',
    ],
  },
  {
    id: 'art-5',
    slug: 'kebiasaan-membaca-pelan-di-era-layar',
    title: 'Membaca Pelan di Era Layar yang Terburu-buru',
    category: 'Opini',
    publishedAt: '2026-11-11',
    dateLabel: '11 November 2026',
    readingTime: '4 menit baca',
    summary:
      'Mengapa pengalaman membaca teks panjang secara tenang tetap menjadi fondasi berpikir kritis dan empati yang tak tergantikan.',
    pullQuote:
      'Cara kita membaca pelan-pelan membentuk cara kita memahami manusia lain.',
    tags: ['Literasi', 'Membaca', 'Teknologi'],
    baseViews: 248,
    paragraphs: [
      'Sebagian besar konten digital dirancang agar mudah dipindai: kalimat pendek, daftar poin, dan kesimpulan cepat. Pola seperti ini berguna ketika kita mencari petunjuk praktis, tetapi membawa risiko halus bila menjadi satu-satunya cara kita menyerap gagasan.',
      'Persoalan hidup manusia jarang muat dalam tiga poin ringkas. Empati membutuhkan kesabaran untuk mengikuti alur cerita orang lain sampai selesai, termasuk bagian-bagian yang rumit dan tidak nyaman. Kebiasaan membaca teks panjang melatih otot perhatian itu secara diam-diam.',
      'Saya tidak menolak teknologi—situs jurnal ini pun hidup di layar. Namun kita selalu bisa memilih ruang digital seperti apa yang ingin kita kunjungi: ruang yang berteriak meminta perhatian setiap detik, atau ruang yang duduk tenang seperti rak buku kayu dan menunggu kita membuka halamannya ketika siap.',
    ],
  },
  {
    id: 'art-6',
    slug: 'keindahan-hal-hal-biasa-di-sekitar-kita',
    title: 'Keindahan Hal-Hal Biasa yang Sering Terlewat',
    category: 'Kehidupan',
    publishedAt: '2026-10-29',
    dateLabel: '29 Oktober 2026',
    readingTime: '4 menit baca',
    summary:
      'Catatan ringan tentang bunyi hujan di atap, bau kertas baru, percakapan singkat di beranda, dan bagaimana keseharian menyimpan kebahagiaan paling jujur.',
    pullQuote:
      'Barangkali hidup yang baik bukanlah rangkaian peristiwa besar, melainkan perhatian penuh pada pagi yang sederhana.',
    tags: ['Keseharian', 'Syukur', 'Ritme Hidup'],
    baseViews: 281,
    paragraphs: [
      'Ketika masih lebih muda, saya membayangkan kebahagiaan selalu datang bersama momen besar: kelulusan, perjalanan jauh, atau pencapaian yang bisa diumumkan dengan bangga. Seiring berjalannya waktu, dugaan itu pelan-pelan berubah.',
      'Momen yang paling sering bertahan di ingatan ternyata justru hal-hal kecil yang tidak pernah dijadwalkan: cahaya sore yang miring di atas meja makan, teh hangat saat hujan turun di luar jendela, atau tawa singkat bersama keluarga di sela percakapan tanpa agenda.',
      'Menghargai keseharian bukan berarti berhenti bermimpi. Ia hanya mengingatkan kita agar tidak menunda rasa cukup sampai seluruh rencana besar terwujud. Hari ini pun, dengan segala ketidaksempurnaannya, layak dialami sepenuhnya.',
    ],
  },
  {
    id: 'art-7',
    slug: 'bahasa-yang-lembut-untuk-pikiran-yang-keras',
    title: 'Bahasa yang Lembut untuk Pikiran yang Terlalu Keras',
    category: 'Psikologi',
    publishedAt: '2026-10-15',
    dateLabel: '15 Oktober 2026',
    readingTime: '5 menit baca',
    summary:
      'Bagaimana pilihan kata yang kita gunakan saat berbicara kepada diri sendiri memengaruhi keberanian untuk bertumbuh.',
    tags: ['Bahasa', 'Kesehatan Batin', 'Refleksi'],
    baseViews: 215,
    paragraphs: [
      'Perhatikan nada suara yang muncul di kepala saat kita melakukan kekeliruan kecil. Sering kali kita mengucapkan kalimat kepada diri sendiri yang tidak pernah tega kita ucapkan kepada seorang sahabat.',
      'Bahasa tidak hanya menggambarkan kenyataan; ia juga ikut membentuknya. Ketika kegagalan disebut sebagai tanda kebodohan, langkah berikutnya terasa berat dan penuh takut. Namun ketika ia disebut sebagai bagian wajar dari proses belajar, ruang untuk mencoba kembali segera terbuka.',
      'Bersikap lembut kepada diri sendiri bukanlah bentuk pembenaran atas kemalasan. Justru dengan ketegasan yang tenang dan penuh hormat, seseorang mampu memperbaiki arah tanpa menghancurkan rasa berharganya sendiri.',
    ],
  },
  {
    id: 'art-8',
    slug: 'perpustakaan-kecil-di-dalam-kepala',
    title: 'Membangun Perpustakaan Kecil di Dalam Kepala',
    category: 'Esai',
    publishedAt: '2026-09-30',
    dateLabel: '30 September 2026',
    readingTime: '5 menit baca',
    summary:
      'Setiap buku yang sungguh-sungguh kita renungkan meninggalkan sebuah rak sunyi yang kelak menemani cara kita membuat keputusan.',
    tags: ['Buku', 'Membaca', 'Gagasan'],
    baseViews: 198,
    paragraphs: [
      'Ada buku yang dibaca sekali lalu mudah dilupakan, tetapi ada pula beberapa buku yang terasa seperti teman bicara sepanjang usia. Kita mungkin tidak lagi hafal nomor halamannya, namun kehangatan dan kejujuran cara berpikirnya menetap lama.',
      'Membaca dengan penuh perhatian bukan soal mengejar target jumlah buku setiap tahun. Lima buku yang sungguh diresapi, diberi tanda pensil di tepinya, dan didiskusikan dengan tenang dalam catatan pribadi jauh lebih membentuk karakter daripada lima puluh judul yang hanya melintas.',
      'Pelan-pelan, bacaan itu menyusun perpustakaan kecil di dalam kepala kita sendiri—sebuah tempat pulang ketika hidup mengajukan pertanyaan yang tak bisa dijawab dengan tergesa-gesa.',
    ],
  },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    numberLabel: '01',
    kind: 'Pemikiran',
    content:
      'Kadang kita tidak sedang kekurangan waktu. Kita hanya terlalu sering membagi perhatian kepada hal-hal yang tidak benar-benar kita pedulikan.',
    dateLabel: '28 Desember 2026',
    createdAt: '2026-12-28',
    mood: 'Pagi yang tenang',
  },
  {
    id: 'note-2',
    numberLabel: '02',
    kind: 'Kutipan',
    content:
      'Menulis adalah cara paling jujur untuk mengetahui apakah sebuah pikiran benar-benar jernih, atau hanya terdengar meyakinkan di dalam kepala.',
    source: 'Catatan bacaan pribadi',
    dateLabel: '21 Desember 2026',
    createdAt: '2026-12-21',
  },
  {
    id: 'note-3',
    numberLabel: '03',
    kind: 'Refleksi',
    content:
      'Tidak setiap percakapan harus dimenangkan. Beberapa percakapan cukup didengarkan sampai tuntas agar kedua pihak merasa diakui.',
    dateLabel: '16 Desember 2026',
    createdAt: '2026-12-16',
    mood: 'Sore selepas hujan',
  },
  {
    id: 'note-4',
    numberLabel: '04',
    kind: 'Pemikiran',
    content:
      'Belajar merasa nyaman dengan ketidakpastian adalah tanda kedewasaan intelektual yang jarang diajarkan di bangku sekolah.',
    dateLabel: '10 Desember 2026',
    createdAt: '2026-12-10',
  },
  {
    id: 'note-5',
    numberLabel: '05',
    kind: 'Kutipan',
    content:
      'Sebuah ruangan tanpa buku ibarat tubuh tanpa jiwa; tetapi sebuah buku yang tak pernah direnungkan ibarat jendela yang tak pernah dibuka.',
    source: 'Parafrasa tradisi literasi klasik',
    dateLabel: '04 Desember 2026',
    createdAt: '2026-12-04',
  },
  {
    id: 'note-6',
    numberLabel: '06',
    kind: 'Refleksi',
    content:
      'Menjaga kebiasaan kecil—membaca dua puluh menit, berjalan kaki tanpa ponsel, menulis tiga kalimat sebelum tidur—jauh lebih mengubah hidup daripada resolusi setahun sekali.',
    dateLabel: '26 November 2026',
    createdAt: '2026-11-26',
    mood: 'Malam minggu',
  },
  {
    id: 'note-7',
    numberLabel: '07',
    kind: 'Pemikiran',
    content:
      'Rasa heran adalah bahan bakar paling murni bagi seorang pemikir. Selama kita masih sanggup bertanya "mengapa", usia tidak pernah benar-benar menua.',
    dateLabel: '18 November 2026',
    createdAt: '2026-11-18',
  },
  {
    id: 'note-8',
    numberLabel: '08',
    kind: 'Refleksi',
    content:
      'Ada keindahan tersendiri pada halaman yang penuh coretan pensil dan lipatan kecil di sudutnya; ia menandai bahwa sebuah gagasan pernah diajak berdialog.',
    dateLabel: '09 November 2026',
    createdAt: '2026-11-09',
  },
  {
    id: 'note-9',
    numberLabel: '09',
    kind: 'Kutipan',
    content:
      'Orang yang tergesa-gesa melihat banyak hal, tetapi orang yang berhenti sejenak mengerti maknanya.',
    source: 'Catatan perjalanan, Oktober',
    dateLabel: '27 Oktober 2026',
    createdAt: '2026-10-27',
  },
];

export const ABOUT_READINGS: ReadingBook[] = [
  {
    id: 'book-1',
    title: 'In Praise of Shadows',
    author: 'Jun\'ichirō Tanizaki',
    note: 'Tentang keindahan kesenyapan, cahaya redup, dan tekstur alami.',
  },
  {
    id: 'book-2',
    title: 'The Art of Stillness',
    author: 'Pico Iyer',
    note: 'Esai singkat yang menenangkan tentang pentingnya duduk diam.',
  },
  {
    id: 'book-3',
    title: 'Walden',
    author: 'Henry David Thoreau',
    note: 'Pengamatan tajam mengenai kesederhanaan dan perhatian penuh.',
  },
  {
    id: 'book-4',
    title: 'Catatan Pinggir',
    author: 'Goenawan Mohamad',
    note: 'Inspirasi utama tentang kelenturan bahasa esai Indonesia yang bernas.',
  },
];

export const ABOUT_TOPICS = [
  {
    title: 'Refleksi & Kehidupan',
    description:
      'Mengamati ritme keseharian, perjalanan batin, serta arti sederhana dari kehadiran penuh.',
  },
  {
    title: 'Pendidikan & Literasi',
    description:
      'Gagasan tentang cara belajar yang memanusiakan, membaca pelan, dan merawat rasa ingin tahu.',
  },
  {
    title: 'Psikologi Keseharian',
    description:
      'Memahami emosi, bahasa batin, kelelahan yang sunyi, dan kebiasaan berpikir yang lebih sehat.',
  },
  {
    title: 'Esai & Opini',
    description:
      'Tanggapan tenang terhadap budaya digital, informasi modern, serta pertanyaan sosial kontemporer.',
  },
];
