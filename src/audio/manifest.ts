export interface LocalizedVoiceScript {
  outputFile: string;
  voiceStudioText: string;
  ttsFallbackText: string;
  tone: string;
}

export interface AudioManifestEntry {
  key: string;
  outputFile: string;
  voiceStudioText: string;
  ttsFallbackText: string;
  tone: string;
  id: LocalizedVoiceScript;
}

const DEFAULT_EN_TONE = 'Warm, slow, cheerful British/neutral English teacher voice for ages 3-6';
const DEFAULT_ID_TONE = 'Suara guru TK Bahasa Indonesia yang hangat, pelan, dan ceria untuk usia 3-6 tahun';

function entry(
  key: string,
  enVoice: string,
  idVoice: string,
  enFallback: string = enVoice,
  idFallback: string = idVoice,
  tone = DEFAULT_EN_TONE,
  idTone = DEFAULT_ID_TONE
): AudioManifestEntry {
  return {
    key,
    outputFile: `public/audio/en/${key}.mp3`,
    voiceStudioText: enVoice,
    ttsFallbackText: enFallback,
    tone,
    id: {
      outputFile: `public/audio/id/${key}.mp3`,
      voiceStudioText: idVoice,
      ttsFallbackText: idFallback,
      tone: idTone,
    },
  };
}

const RAW_ENTRIES: AudioManifestEntry[] = [
  // Hub & System Prompts
  entry(
    'hub.welcome',
    'Hello, Little Explorer! Tap a glowing island on the map to play!',
    'Hai, Penjelajah Kecil! Yuk pilih pulau yang bersinar di peta buat mulai main!'
  ),
  entry(
    'island.phonics_bay',
    'Welcome to Phonics Bay! Let us listen to fun letter sounds!',
    'Selamat datang di Pulau Huruf! Yuk main tebak bunyi huruf yang seru!'
  ),
  entry(
    'island.number_meadow',
    'Welcome to Number Meadow! Let us count and build patterns!',
    'Selamat datang di Taman Angka! Yuk berhitung dan kasih makan kelinci!'
  ),
  entry(
    'island.wonder_woods',
    'Welcome to Wonder Woods! Let us explore feelings and nature!',
    'Selamat datang di Hutan Cerita! Yuk kenal macam-macam perasaan dan alam!'
  ),
  entry(
    'praise.great_job',
    'Well done! You found it!',
    'Wah, pintar banget! Kamu berhasil!',
    undefined,
    undefined,
    'Bright joyful praise',
    'Pujian ceria dan hangat'
  ),
  entry(
    'praise.amazing',
    'Amazing job! What a clever explorer!',
    'Keren banget! Penjelajah kecil yang pintar!',
    undefined,
    undefined,
    'Bright joyful praise',
    'Pujian ceria dan hangat'
  ),
  entry(
    'praise.celebrate',
    'Hooray! You earned a brand new golden sticker!',
    'Yeay! Kamu dapat stiker emas baru nih!',
    undefined,
    undefined,
    'Celebratory warm cheer',
    'Sorakan hangat merayakan keberhasilan'
  ),
  entry(
    'hint.try_again',
    'Almost! Listen closely and try again.',
    'Yuk coba sekali lagi, dengar baik-baik ya!',
    undefined,
    undefined,
    'Gentle encouraging reassurance',
    'Dorongan lembut penuh semangat'
  ),
  entry(
    'hint.look_glow',
    'Look at the glowing picture! You can do it!',
    'Coba lihat gambar yang bersinar ya! Kamu pasti bisa!',
    undefined,
    undefined,
    'Gentle encouraging reassurance',
    'Dorongan lembut penuh semangat'
  ),
  entry(
    'hint.too_many',
    'Oops, too many! Tap one inside the bowl to take it out.',
    'Wah, kelincinya kekenyangan! Ketuk satu di mangkuk buat diambil lagi ya.',
    undefined,
    undefined,
    'Playful gentle guidance',
    'Arahan lembut dan ramah'
  ),
  entry(
    'hint.add_more',
    'Almost! Add a few more, then press Check!',
    'Kelincinya masih lapar nih! Tambah sedikit lagi, lalu tekan Cek Yuk!',
    undefined,
    undefined,
    'Playful gentle guidance',
    'Arahan lembut dan ramah'
  ),

  // Numbers 1..12
  entry('numbers.1', 'One!', 'Satu!'),
  entry('numbers.2', 'Two!', 'Dua!'),
  entry('numbers.3', 'Three!', 'Tiga!'),
  entry('numbers.4', 'Four!', 'Empat!'),
  entry('numbers.5', 'Five!', 'Lima!'),
  entry('numbers.6', 'Six!', 'Enam!'),
  entry('numbers.7', 'Seven!', 'Tujuh!'),
  entry('numbers.8', 'Eight!', 'Delapan!'),
  entry('numbers.9', 'Nine!', 'Sembilan!'),
  entry('numbers.10', 'Ten!', 'Sepuluh!'),
  entry('numbers.11', 'Eleven!', 'Sebelas!'),
  entry('numbers.12', 'Twelve!', 'Dua belas!'),

  // Phonics Bay — Sound Safari (EY1 & EY2 initial phonemes)
  entry(
    'phonics.a.prompt',
    'Listen carefully: ah, ah! Tap the picture that starts with ah!',
    'Dengarkan baik-baik: a, a! Ketuk gambar yang bunyi awalnya seperti Apple!',
    'Listen carefully! Tap the picture that starts with the same sound as apple!',
    'Dengarkan baik-baik! Ketuk gambar yang bunyi awalnya sama seperti Apple!',
    'Clear synthetic phonics /æ/ sound'
  ),
  entry(
    'phonics.b.prompt',
    'Listen carefully: buh, buh! Tap the picture that starts with buh!',
    'Dengarkan baik-baik: b, b! Ketuk gambar yang bunyi awalnya seperti Ball!',
    'Listen carefully! Tap the picture that starts with the same sound as ball!',
    'Dengarkan baik-baik! Ketuk gambar yang bunyi awalnya sama seperti Ball!',
    'Clear synthetic phonics /b/ sound'
  ),
  entry(
    'phonics.c.prompt',
    'Listen carefully: kuh, kuh! Tap the picture that starts with kuh!',
    'Dengarkan baik-baik: k, k! Ketuk gambar yang bunyi awalnya seperti Cat!',
    'Listen carefully! Tap the picture that starts with the same sound as cat!',
    'Dengarkan baik-baik! Ketuk gambar yang bunyi awalnya sama seperti Cat!',
    'Clear synthetic phonics /k/ sound'
  ),
  entry(
    'phonics.d.prompt',
    'Listen carefully: duh, duh! Tap the picture that starts with duh!',
    'Dengarkan baik-baik: d, d! Ketuk gambar yang bunyi awalnya seperti Dog!',
    'Listen carefully! Tap the picture that starts with the same sound as dog!',
    'Dengarkan baik-baik! Ketuk gambar yang bunyi awalnya sama seperti Dog!',
    'Clear synthetic phonics /d/ sound'
  ),
  entry(
    'phonics.f.prompt',
    'Listen carefully: fff, fff! Tap the picture that starts with fff!',
    'Dengarkan baik-baik: fff, fff! Ketuk gambar yang bunyi awalnya seperti Fish!',
    'Listen carefully! Tap the picture that starts with the same sound as fish!',
    'Dengarkan baik-baik! Ketuk gambar yang bunyi awalnya sama seperti Fish!',
    'Clear synthetic phonics /f/ sound'
  ),
  entry(
    'phonics.m.prompt',
    'Listen carefully: mmm, mmm! Tap the picture that starts with mmm!',
    'Dengarkan baik-baik: mmm, mmm! Ketuk gambar yang bunyi awalnya seperti Moon!',
    'Listen carefully! Tap the picture that starts with the same sound as moon!',
    'Dengarkan baik-baik! Ketuk gambar yang bunyi awalnya sama seperti Moon!',
    'Clear synthetic phonics /m/ sound'
  ),
  entry(
    'phonics.s.prompt',
    'Listen carefully: sss, sss! Tap the picture that starts with sss!',
    'Dengarkan baik-baik: sss, sss! Ketuk gambar yang bunyi awalnya seperti Sun!',
    'Listen carefully! Tap the picture that starts with the same sound as sun!',
    'Dengarkan baik-baik! Ketuk gambar yang bunyi awalnya sama seperti Sun!',
    'Clear synthetic phonics /s/ sound'
  ),

  // Phonics Bay — EY3 CVC Blended Words
  entry(
    'phonics.cvc.cat',
    'Blend the sounds: kuh... ah... tuh... cat! Tap the cat!',
    'Gabungkan bunyinya: c... a... t... cat! Ketuk gambar kucing!',
    'Blend the sounds together to make the word: cat! Tap the cat!',
    'Gabungkan bunyi huruf menjadi kata: cat! Ketuk gambar Cat!',
    'Slow rhythmic CVC phonics blending'
  ),
  entry(
    'phonics.cvc.dog',
    'Blend the sounds: duh... oh... guh... dog! Tap the dog!',
    'Gabungkan bunyinya: d... o... g... dog! Ketuk gambar anjing!',
    'Blend the sounds together to make the word: dog! Tap the dog!',
    'Gabungkan bunyi huruf menjadi kata: dog! Ketuk gambar Dog!',
    'Slow rhythmic CVC phonics blending'
  ),
  entry(
    'phonics.cvc.sun',
    'Blend the sounds: sss... uh... nnn... sun! Tap the sun!',
    'Gabungkan bunyinya: s... u... n... sun! Ketuk gambar matahari!',
    'Blend the sounds together to make the word: sun! Tap the sun!',
    'Gabungkan bunyi huruf menjadi kata: sun! Ketuk gambar Sun!',
    'Slow rhythmic CVC phonics blending'
  ),
  entry(
    'phonics.cvc.fish',
    'Blend the sounds: fff... ih... shh... fish! Tap the fish!',
    'Gabungkan bunyinya: f... i... sh... fish! Ketuk gambar ikan!',
    'Blend the sounds together to make the word: fish! Tap the fish!',
    'Gabungkan bunyi huruf menjadi kata: fish! Ketuk gambar Fish!',
    'Slow rhythmic CVC phonics blending'
  ),
  entry(
    'phonics.cvc.star',
    'Blend the sounds: sss... tuh... ar... star! Tap the star!',
    'Gabungkan bunyinya: s... t... ar... star! Ketuk gambar bintang!',
    'Blend the sounds together to make the word: star! Tap the star!',
    'Gabungkan bunyi huruf menjadi kata: star! Ketuk gambar Star!',
    'Slow rhythmic CVC phonics blending'
  ),
  entry(
    'phonics.cvc.moon',
    'Blend the sounds: mmm... ooo... nnn... moon! Tap the moon!',
    'Gabungkan bunyinya: m... oo... n... moon! Ketuk gambar bulan!',
    'Blend the sounds together to make the word: moon! Tap the moon!',
    'Gabungkan bunyi huruf menjadi kata: moon! Ketuk gambar Moon!',
    'Slow rhythmic CVC phonics blending'
  ),

  // Phonics Bay — Letter Basket
  entry(
    'phonics.basket.c',
    'Put every picture that starts with the sound kuh into the C basket!',
    'Masukkan gambar yang berawalan bunyi C seperti Cat ke keranjang C!',
    'Put every picture that starts with the same sound as cat into the C basket!'
  ),
  entry(
    'phonics.basket.s',
    'Put every picture that starts with the sound sss into the S basket!',
    'Masukkan gambar yang berawalan bunyi S seperti Sun ke keranjang S!',
    'Put every picture that starts with the same sound as sun into the S basket!'
  ),
  entry(
    'phonics.basket.a',
    'Put every picture that starts with the sound ah into the A basket!',
    'Masukkan gambar yang berawalan bunyi A seperti Apple ke keranjang A!',
    'Put every picture that starts with the same sound as apple into the A basket!'
  ),
  entry(
    'phonics.basket.b',
    'Put every picture that starts with the sound buh into the B basket!',
    'Masukkan gambar yang berawalan bunyi B seperti Ball ke keranjang B!',
    'Put every picture that starts with the same sound as ball into the B basket!'
  ),
  entry(
    'phonics.basket.d',
    'Put every picture that starts with the sound duh into the D basket!',
    'Masukkan gambar yang berawalan bunyi D seperti Dog ke keranjang D!',
    'Put every picture that starts with the same sound as dog into the D basket!'
  ),
  entry(
    'phonics.basket.m',
    'Put every picture that starts with the sound mmm into the M basket!',
    'Masukkan gambar yang berawalan bunyi M seperti Moon ke keranjang M!',
    'Put every picture that starts with the same sound as moon into the M basket!'
  ),
  entry(
    'phonics.basket.two_cs',
    'Sort the pictures into the C basket or the S basket!',
    'Kelompokkan gambar ke keranjang C atau keranjang S!',
    'Sort each picture into the C basket like cat, or the S basket like sun!'
  ),
  entry(
    'phonics.basket.two_df',
    'Sort the pictures into the D basket or the F basket!',
    'Kelompokkan gambar ke keranjang D atau keranjang F!',
    'Sort each picture into the D basket like dog, or the F basket like fish!'
  ),
  entry(
    'phonics.basket.two_ab',
    'Sort the pictures into the A basket or the B basket!',
    'Kelompokkan gambar ke keranjang A atau keranjang B!',
    'Sort each picture into the A basket like apple, or the B basket like ball!'
  ),

  // Number Meadow — Count & Feed
  entry('math.count.1', 'Give the bunny 1 carrot, then press Check!', 'Kasih kelinci 1 wortel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.2', 'Give the bunny 2 carrots, then press Check!', 'Kasih kelinci 2 wortel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.3', 'Give the bunny 3 carrots, then press Check!', 'Kasih kelinci 3 wortel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.3_apples', 'Give the bunny 3 crunchy apples, then press Check!', 'Kasih kelinci 3 apel renyah yuk, lalu tekan Cek Yuk!'),
  entry('math.count.4', 'Give the bunny 4 carrots, then press Check!', 'Kasih kelinci 4 wortel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.5', 'Give the bunny 5 carrots, then press Check!', 'Kasih kelinci 5 wortel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.6', 'Give the bunny 6 apples, then press Check!', 'Kasih kelinci 6 apel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.7', 'Give the bunny 7 carrots, then press Check!', 'Kasih kelinci 7 wortel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.8', 'Give the bunny 8 apples, then press Check!', 'Kasih kelinci 8 apel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.9', 'Give the bunny 9 carrots, then press Check!', 'Kasih kelinci 9 wortel yuk, lalu tekan Cek Yuk!'),
  entry('math.count.10', 'Give the bunny 10 stars, then press Check!', 'Kasih kelinci 10 bintang yuk, lalu tekan Cek Yuk!'),
  entry(
    'math.add.2_3',
    'There are 2 apples in the bowl. Add 3 more apples so there are 5 altogether, then press Check!',
    'Sudah ada 2 apel di mangkuk. Tambahkan 3 apel lagi supaya menjadi 5, lalu tekan Cek!'
  ),
  entry(
    'math.add.3_3',
    'There are 3 carrots in the bowl. Add 3 more carrots so there are 6 altogether, then press Check!',
    'Sudah ada 3 wortel di mangkuk. Tambahkan 3 wortel lagi supaya menjadi 6, lalu tekan Cek!'
  ),
  entry(
    'math.add.4_3',
    'There are 4 apples in the bowl. Add 3 more apples so there are 7 altogether, then press Check!',
    'Sudah ada 4 apel di mangkuk. Tambahkan 3 apel lagi supaya menjadi 7, lalu tekan Cek!'
  ),
  entry(
    'math.add.5_3',
    'There are 5 carrots in the bowl. Add 3 more carrots so there are 8 altogether, then press Check!',
    'Sudah ada 5 wortel di mangkuk. Tambahkan 3 wortel lagi supaya menjadi 8, lalu tekan Cek!'
  ),
  entry(
    'math.add.4_5',
    'There are 4 stars in the bowl. Add 5 more stars so there are 9 altogether, then press Check!',
    'Sudah ada 4 bintang di mangkuk. Tambahkan 5 bintang lagi supaya menjadi 9, lalu tekan Cek!'
  ),
  entry(
    'math.add.6_4',
    'There are 6 apples in the bowl. Add 4 more apples so there are 10 altogether, then press Check!',
    'Sudah ada 6 apel di mangkuk. Tambahkan 4 apel lagi supaya menjadi 10, lalu tekan Cek!'
  ),

  // Number Meadow — Pattern Bridge
  entry(
    'math.pattern.complete',
    'Look at the bridge pattern! What comes next to fix the bridge?',
    'Lihat pola jembatan ini! Gambar apa selanjutnya untuk memperbaiki jembatan?'
  ),
  entry(
    'math.pattern.number',
    'Look at the number pattern! Which number comes next on the bridge?',
    'Lihat pola angkanya! Angka berapa yang selanjutnya di jembatan?'
  ),

  // Wonder Woods — Feelings Mirror (EY1 & EY2)
  entry(
    'world.feel.happy_gift',
    'Leo got a shiny new play ball for his birthday! How does Leo feel?',
    'Leo mendapat bola mainan baru untuk ulang tahunnya! Bagaimana perasaan Leo?'
  ),
  entry(
    'world.feel.sad_icecream',
    'Maya dropped her ice cream on the ground. How does Maya feel?',
    'Es krim Maya jatuh ke tanah. Bagaimana perasaan Maya?'
  ),
  entry(
    'world.feel.angry_tower',
    'Someone knocked down Sam tall block tower. How does Sam feel?',
    'Menara balok tinggi milik Sam tersenggol sampai jatuh. Bagaimana perasaan Sam?'
  ),
  entry(
    'world.feel.calm_bedtime',
    'Aria takes a slow deep breath under the starry sky. How does Aria feel?',
    'Aria menarik napas pelan di bawah langit berbintang. Bagaimana perasaan Aria?'
  ),
  entry(
    'world.feel.happy_puppy',
    'Mia is hugging her friendly little puppy! How does Mia feel?',
    'Mia sedang memeluk anak anjing kecilnya yang lucu! Bagaimana perasaan Mia?'
  ),
  entry(
    'world.feel.sad_rain',
    'Noah wanted to play outside, but it started raining. How does Noah feel?',
    'Noah ingin bermain di luar, tapi tiba-tiba turun hujan. Bagaimana perasaan Noah?'
  ),

  // Wonder Woods — Feelings Mirror (EY3 1-step Empathy)
  entry(
    'world.empathy.sad_friend',
    'Maya dropped her ice cream and feels sad. What can we do to help Maya feel better?',
    'Es krim Maya jatuh dan ia merasa sedih. Apa yang bisa kita lakukan untuk menghibur Maya?'
  ),
  entry(
    'world.empathy.angry_breath',
    'Sam feels angry because his blocks fell down. What helps Sam calm down?',
    'Sam merasa kesal karena baloknya jatuh. Apa yang bisa membantu Sam merasa tenang?'
  ),
  entry(
    'world.empathy.lonely_play',
    'Mia sits alone and looks sad. What is a kind thing to do?',
    'Mia duduk sendirian dan terlihat sedih. Sikap baik apa yang bisa kita lakukan?'
  ),
  entry(
    'world.empathy.share_ball',
    'Leo has two balls and his friend has none. What is a kind way to play?',
    'Leo punya dua bola, sedangkan temannya tidak punya. Bagaimana cara bermain yang baik?'
  ),
  entry(
    'world.empathy.calm_story',
    'Noah feels worried before bedtime. What can help Noah feel calm?',
    'Noah merasa gelisah sebelum tidur. Apa yang bisa membantu Noah merasa tenang?'
  ),
  entry(
    'world.empathy.happy_cheer',
    'Your friend just built a great bridge and feels proud! What can you do?',
    'Temanmu baru saja membuat jembatan hebat dan merasa bangga! Apa yang bisa kamu lakukan?'
  ),

  // Wonder Woods — Home Sweet Habitat
  entry(
    'world.habitat.land_water',
    'Sort each animal into Land or Water!',
    'Kelompokkan setiap hewan ke tempat hidupnya di Darat atau Air!'
  ),
  entry(
    'world.habitat.day_night',
    'Sort what we see in the Daytime or at Nighttime!',
    'Kelompokkan benda langit yang terlihat saat Siang atau Malam!'
  ),
  entry(
    'world.habitat.living_nonliving',
    'Sort which ones are Living Things and which ones are Toys or Objects!',
    'Kelompokkan mana Makhluk Hidup dan mana Mainan atau Benda Mati!'
  ),

  // New Tactile Mini-Games — Flashlight Finder & Bubble Pop Numbers
  entry(
    'phonics.flashlight.find',
    'Shine the warm flashlight around the dark room and tap all three matching letters!',
    'Geser lampu senter di kamar gelap, lalu ketuk tiga huruf yang cocok ya!'
  ),
  entry(
    'phonics.flashlight.case',
    'Shine the flashlight to find all three little lowercase letters hiding in the dark!',
    'Geser lampu senter untuk menemukan tiga huruf kecil yang bersembunyi di kamar gelap!'
  ),
  entry(
    'math.bubble.find',
    'Pop all three floating soap bubbles that show the matching number!',
    'Pecahkan tiga balon sabun yang angkanya cocok ya!'
  ),
  entry(
    'math.bubble.sum',
    'Add the numbers together, then pop all three matching soap bubbles!',
    'Hitung dulu jumlahnya, lalu pecahkan tiga balon sabun dengan angka jawabannya!'
  ),
];

export const AUDIO_MANIFEST: Record<string, AudioManifestEntry> = Object.fromEntries(
  RAW_ENTRIES.map((e) => [e.key, e])
);
