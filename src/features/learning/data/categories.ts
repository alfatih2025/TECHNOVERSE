import type { LearningCategory, LearningTopic } from '../types';

export const learningCategories: LearningCategory[] = [
  { id: 'electronics', slug: 'electronics', title: 'Elektronika Dasar', description: 'Mengenal tegangan, arus, komponen, dan rangkaian.', outcomes: ['Membaca rangkaian sederhana', 'Menghitung hubungan V, I, dan R', 'Membedakan rangkaian seri dan paralel'], difficultyRange: 'Pemula / Menengah', topicIds: ['electronics-fundamentals'] },
  { id: 'microcontrollers', slug: 'microcontrollers', title: 'Fundamental Mikrokontroler', description: 'Memahami CPU, GPIO, memori, dan firmware.', outcomes: ['Memilih pin input/output', 'Membaca dokumentasi papan', 'Merancang interaksi tombol dan LED'], difficultyRange: 'Pemula / Menengah', topicIds: ['microcontroller-fundamentals'] },
  { id: 'programming', slug: 'programming', title: 'Pemrograman', description: 'Belajar logika, tipe data, kondisi, dan perulangan.', outcomes: ['Menulis logika C/C++ dasar', 'Menggunakan variabel dan kondisi', 'Menghindari blokir yang berlebihan'], difficultyRange: 'Pemula / Menengah', topicIds: ['programming-fundamentals'] },
  { id: 'iot', slug: 'iot', title: 'Internet of Things', description: 'Menghubungkan sensor, konektivitas, dan dashboard.', outcomes: ['Memetakan arsitektur IoT', 'Memahami alur MQTT', 'Merancang sistem monitoring'], difficultyRange: 'Pemula / Lanjutan', topicIds: ['iot-fundamentals'] },
  { id: 'aiot', slug: 'aiot', title: 'AI & AIoT', description: 'Menggabungkan data IoT dengan keputusan cerdas.', outcomes: ['Membedakan aturan dan model ML', 'Memahami alur sensor-ke-keputusan', 'Mempertimbangkan kendala edge'], difficultyRange: 'Menengah / Lanjutan', topicIds: ['aiot-fundamentals'] },
  { id: 'robotics', slug: 'robotics', title: 'Fundamental Robotika', description: 'Memahami struktur, kontrol, sensor, dan aktuator.', outcomes: ['Memetakan subsistem robot', 'Memahami loop umpan balik', 'Membandingkan sumber tenaga'], difficultyRange: 'Pemula / Menengah', topicIds: ['robotics-fundamentals'] },
];

export const learningTopics: LearningTopic[] = [
  { id: 'electronics-fundamentals', categoryId: 'electronics', title: 'Fondasi Rangkaian', description: 'Konsep inti untuk membaca dan membangun rangkaian sederhana.', lessonIds: ['intro-electronics', 'voltage-current-resistance', 'ohms-law', 'series-parallel'] },
  { id: 'microcontroller-fundamentals', categoryId: 'microcontrollers', title: 'Papan Mikrokontroler', description: 'Arsitektur dan antarmuka pin untuk eksperimen tertarget.', lessonIds: ['what-is-microcontroller', 'gpio-digital'] },
  { id: 'programming-fundamentals', categoryId: 'programming', title: 'Logika Pemrograman', description: 'Dasar representasi data dan kendali alur program.', lessonIds: ['variables-data-types', 'conditions-loops'] },
  { id: 'iot-fundamentals', categoryId: 'iot', title: 'Sistem Terhubung', description: 'Dari perangkat lapangan menuju aplikasi pengguna.', lessonIds: ['iot-architecture', 'mqtt-fundamentals'] },
  { id: 'aiot-fundamentals', categoryId: 'aiot', title: 'Keputusan Cerdas', description: 'Aturan, model, dan keputusan yang dapat dijelaskan.', lessonIds: ['intro-aiot'] },
  { id: 'robotics-fundamentals', categoryId: 'robotics', title: 'Arsitektur Robot', description: 'Memahami komponen dan kendali loop tertutup.', lessonIds: ['robot-architecture'] },
];
