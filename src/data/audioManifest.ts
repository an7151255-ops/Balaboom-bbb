import type { WorldId } from '../types.ts';

export type AudioCueType = 'intro' | 'correct' | 'retry' | 'victory' | 'world' | 'stage' | 'sound';

export interface AudioManifestEntry {
  key: string;
  fileName: string;
  worldId: WorldId | 'platform';
  activityId?: string;
  cueType: AudioCueType;
  textKk: string;
  voiceName: 'Kore' | 'Aoede' | 'Leda';
  stylePrompt: string;
  calm: boolean;
}

const WORLD_VOICE_STYLE: Record<WorldId | 'platform', { voiceName: 'Kore' | 'Aoede' | 'Leda'; stylePrompt: string; calm: boolean }> = {
  platform: {
    voiceName: 'Kore',
    stylePrompt: 'Speak in clear, warm, cheerful Kazakh like a kind kindergarten teacher welcoming a 4-year-old child.',
    calm: false,
  },
  lab: {
    voiceName: 'Kore',
    stylePrompt: 'Speak in clear, warm, curious and playful Kazakh like a friendly science teacher inspiring a 4-year-old young explorer.',
    calm: false,
  },
  colors: {
    voiceName: 'Kore',
    stylePrompt: 'Speak in clear, melodic, joyful Kazakh like a gentle art teacher painting and exploring colors with a 4-year-old child.',
    calm: false,
  },
  nature: {
    voiceName: 'Kore',
    stylePrompt: 'Speak in clear, warm, bright and caring Kazakh like a friendly nature guide exploring animals and gardens with a 4-year-old child.',
    calm: false,
  },
  robotics: {
    voiceName: 'Kore',
    stylePrompt: 'Speak in clear, warm, upbeat and encouraging Kazakh like a supportive preschool teacher guiding a 4-year-old little engineer.',
    calm: false,
  },
  smart: {
    voiceName: 'Kore',
    stylePrompt: 'Speak in clear, warm, thoughtful and cheerful Kazakh like a patient preschool teacher helping a 4-year-old child solve fun puzzles.',
    calm: false,
  },
  inclusive: {
    voiceName: 'Leda',
    stylePrompt: 'Speak very softly, gently, slowly and calmly in clear Kazakh with comforting warmth, never loud or rushed, ideal for a 4-year-old child with special educational needs.',
    calm: true,
  },
};

interface ActivityAudioSpec {
  id: string;
  worldId: WorldId;
  intro: string;
  correct: string;
  retry: string;
  victory: string;
  fileNames?: {
    intro?: string;
    correct?: string;
    retry?: string;
    victory?: string;
  };
}

const LAB_CORRECT_TEXT = 'Жарайсың! Сен дұрыс таптың! Керемет!';
const LAB_RETRY_TEXT = 'Ойланып көр.';
const LAB_VICTORY_TEXT = 'Жарайсың! Сен дұрыс таптың! Керемет!';

const ACTIVITY_AUDIO_SPECS: ActivityAudioSpec[] = [
  // ========================
  // 1. ЗЕРТТЕУШІЛЕР ӘЛЕМІ (LAB)
  // ========================
  {
    id: 'lab_2_01',
    worldId: 'lab',
    intro: 'Мұзға күн түссе не болады?',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_2_01_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_2_02',
    worldId: 'lab',
    intro: 'Екі затты есте сақта да, қайсысы ауысқанын тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_2_02_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_2_03',
    worldId: 'lab',
    intro: 'Балапан қай орында тұр? Есте сақта да, жасырған соң тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_2_03_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_2_04',
    worldId: 'lab',
    intro: 'Қай зат жеміс емес? Артық затты тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_2_04_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_3_01',
    worldId: 'lab',
    intro: 'Ағаш қайық суда қалқи ма, әлде бата ма? Болжам таңдап тексер!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_3_01_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_3_02',
    worldId: 'lab',
    intro: 'Үш затты есте сақта да, қайсысы ауысқанын тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_3_02_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_3_03',
    worldId: 'lab',
    intro: 'Түлкі қай орында тұр? Есте сақта да, жасырған соң тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_3_03_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_3_04',
    worldId: 'lab',
    intro: 'Үш жемістің ішінде қай зат артық? Соны тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'lab_3_04_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_4_01',
    worldId: 'lab',
    intro: 'Магнит темір кілтке қалай әсер етеді? Болжам таңдап тексер!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'researcher_game3_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_4_02',
    worldId: 'lab',
    intro: 'Сұрақты тыңдап, дұрыс құралды таңда!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'researcher_game2_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_4_03',
    worldId: 'lab',
    intro: 'Үкі қай қорапта отыр? Есте сақта да, жасырған соң тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'researcher_game4_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },
  {
    id: 'lab_4_04',
    worldId: 'lab',
    intro: 'Қай зат өсімдік емес? Артық затты тап!',
    correct: LAB_CORRECT_TEXT,
    retry: LAB_RETRY_TEXT,
    victory: LAB_VICTORY_TEXT,
    fileNames: {
      intro: 'researcher_game1_intro.mp3',
      correct: 'researcher_correct.mp3',
      retry: 'researcher_retry.mp3',
      victory: 'researcher_victory.mp3',
    },
  },

  // ========================
  // 2. ТҮСТЕР ЖӘНЕ ШЫҒАРМАШЫЛЫҚ ӘЛЕМІ (COLORS)
  // ========================
  {
    id: 'colors_2_01',
    worldId: 'colors',
    intro: 'Сәлем, кішкентай суретші! Қызыл мен сары бояуды араластырып, қандай түс шығатынын көр!',
    correct: 'Қандай әдемі! Қызғылт сары түс шықты!',
    retry: 'Колбадағы жарқыраған түске қарап қайта таңда!',
    victory: 'Жарайсың! Бояулар саған өз сырын ашты!',
  },
  {
    id: 'colors_2_02',
    worldId: 'colors',
    intro: 'Шарлар өз себетін іздеп жүр! Қызыл мен көк шарды өз себетіне сал!',
    correct: 'Тамаша! Екі түсті де өз себетіне дәл қойдың!',
    retry: 'Шардың түсіне қарап, дәл сондай себетке сал!',
    victory: 'Керемет суретші! Түстерді ажыратуды меңгердің!',
  },
  {
    id: 'colors_2_03',
    worldId: 'colors',
    intro: 'Аспанда әдемі кемпірқосақ жарқырасын! Екі түсті доғаны орнына қой!',
    correct: 'Өте әдемі! Доға өз орнына жарқырап түсті!',
    retry: 'Түсіне қарап сәйкес орынды таңда!',
    victory: 'Алақай! Сенің алғашқы кемпірқосағың жарқырады!',
  },
  {
    id: 'colors_2_04',
    worldId: 'colors',
    intro: 'Екі түсті мұқият қара! Бір түс тығылып қалды — қайсысы жоғалды?',
    correct: 'Жарайсың! Жоғалған түсті тез таптың!',
    retry: 'Қасында тұрған түске қарап ойланшы!',
    victory: 'Тамаша! Сен түстердің досысың!',
  },
  {
    id: 'colors_3_01',
    worldId: 'colors',
    intro: 'Көк пен сары бояу қосылса не болады? Араластырып сиқырды көр!',
    correct: 'Ғажап! Көк пен сарыдан жасыл түс пайда болды!',
    retry: 'Колбадағы жаңа түске мұқият қарап таңда!',
    victory: 'Өнерің тамаша! Нағыз бояу шеберісің!',
  },
  {
    id: 'colors_3_02',
    worldId: 'colors',
    intro: 'Сары және жасыл заттарды өз түсіндегі себетке реттеп сал!',
    correct: 'Керемет! Барлық заттар өз үйін тапты!',
    retry: 'Заттың түсін атап, сол түстегі себетті бас!',
    victory: 'Бәрекелді! Түстер әлемі жарқырап кетті!',
  },
  {
    id: 'colors_3_03',
    worldId: 'colors',
    intro: 'Қызыл, сары және көк доғалардан әсем кемпірқосақ құрастырайық!',
    correct: 'Көркем болды! Доғалар әдемі тізіліп тұр!',
    retry: 'Түс ретіне қарап орнына қойып көр!',
    victory: 'Тамаша! Аспанға жарқын кемпірқосақ салдың!',
  },
  {
    id: 'colors_3_04',
    worldId: 'colors',
    intro: 'Үш шардың түсін есте сақта! Қай түс жоғалғанын тауып берші!',
    correct: 'Дәл солай! Жоғалған шарды тез таптың!',
    retry: 'Қай түс жетіспей тұрғанын есіңе түсір!',
    victory: 'Керемет! Түстер сені жақсы көреді!',
  },
  {
    id: 'colors_4_01',
    worldId: 'colors',
    intro: 'Күлгін түс алу үшін қай екі бояуды араластыру керек? Өнеріңді көрсет!',
    correct: 'Керемет! Қызыл мен көк бояудан күлгін түс шығады!',
    retry: 'Басқа екі бояуды таңдап байқап көрші!',
    victory: 'Сен нағыз шебер суретшісің! Түстер сырын білесің!',
  },
  {
    id: 'colors_4_02',
    worldId: 'colors',
    intro: 'Алты затты қызыл, көк және сары себеттерге дұрыс бөліп орналастыр!',
    correct: 'Тамаша! Барлық түсті дәл сұрыптадың!',
    retry: 'Әр заттың түсіне мұқият қара!',
    victory: 'Алақай! Барлық түстер өз орнына қоныстанды!',
  },
  {
    id: 'colors_4_03',
    worldId: 'colors',
    intro: 'Түрлі-түсті доғаларды сүйреп апарып, өз түсіндегі жолаққа орналастыр!',
    correct: 'Сұлу дыбыс! Түстер бірінен соң бірі жарқырап жатыр!',
    retry: 'Доғаның түсіне қарап дәл сондай жолаққа сүйреп көрші!',
    victory: 'Тамаша! Сен кемпірқосақты құрастырдың!',
  },
  {
    id: 'colors_4_04',
    worldId: 'colors',
    intro: 'Суреттегі іздер мен жұптарға мұқият қара! Жұмбақ жоғалған түсті тап!',
    correct: 'Жарайсың! Дұрыс түсті таптың!',
    retry: 'Суреттегі белгі-ізді қарап, қайта ойланып көрші!',
    victory: 'Ғажап! Барлық жұмбақ түстерді тауып, суретті жандандырдың!',
  },

  // ========================
  // 3. ЕРЕКШЕ ӘЛЕМ (INCLUSIVE — Тыныш, баяу, жұмсақ)
  // ========================
  {
    id: 'inclusive_2_01',
    worldId: 'inclusive',
    intro: 'Асықпа. Аспанда жайлап жүзіп жүрген алтын жұлдызды ақырын түрт.',
    correct: 'Өте жақсы. Сен жұлдызды ақырын ұстадың.',
    retry: 'Асықпай, жұлдызды бақылап ақырын түрт.',
    victory: 'Жарайсың. Сен өте сабырлы әрі зейіндісің.',
  },
  {
    id: 'inclusive_2_02',
    worldId: 'inclusive',
    intro: 'Жоғарыдағы көк допқа қара. Дәл сондай көк допты тап.',
    correct: 'Дұрыс. Бірдей көк допты таптың.',
    retry: 'Асықпа. Екі суретті салыстырып қара.',
    victory: 'Өте тамаша. Сенің қолыңнан бәрі келеді.',
  },
  {
    id: 'inclusive_2_03',
    worldId: 'inclusive',
    intro: 'Мысықтың орнын тыныш қарап ал. Сосын жасырғанда тап.',
    correct: 'Керемет. Сүйкімді мысықты таптың.',
    retry: 'Асықпа. Екінші қорапты ақырын ашып көр.',
    victory: 'Жарайсың. Тыныш ойында тамаша орындадың.',
  },
  {
    id: 'inclusive_2_04',
    worldId: 'inclusive',
    intro: 'Ақырын ғана бірінші, сосын екінші жапырақты басып, көбелекке жол көрсет.',
    correct: 'Жақсы. Көбелек алға ақырын жылжыды.',
    retry: 'Асықпа. Жарық жанып тұрған жапырақты бас.',
    victory: 'Тамаша. Көбелек гүлге аман-есен қонды.',
  },
  {
    id: 'inclusive_3_01',
    worldId: 'inclusive',
    intro: 'Асықпай орында. Аспандағы үш сары жұлдызды ақырын түртіп жина.',
    correct: 'Жарайсың. Жұлдызды ақырын таптың.',
    retry: 'Сабырмен қара. Сары жұлдызды таңда.',
    victory: 'Өте жақсы. Үш жұлдызды да жинап алдың.',
  },
  {
    id: 'inclusive_3_02',
    worldId: 'inclusive',
    intro: 'Сол жақтағы суретті таңдап, оң жақтағы дәл сондай жұбымен қос.',
    correct: 'Дұрыс. Әдемі жұп табылды.',
    retry: 'Асықпа. Бірдей суретті іздеп көр.',
    victory: 'Тамаша. Барлық жұптарды сабырмен қостың.',
  },
  {
    id: 'inclusive_3_03',
    worldId: 'inclusive',
    intro: 'Карталарды тыныш қарап ал. Сосын бірдей екі жұпты аш.',
    correct: 'Жақсы. Бірдей жұп ашылды.',
    retry: 'Қам жеме, қайта ашып көруге болады.',
    victory: 'Жарайсың. Барлық жұпты тыныш таптың.',
  },
  {
    id: 'inclusive_3_04',
    worldId: 'inclusive',
    intro: 'Көбелекке көмектес. Бірінші, екінші, үшінші жапырақты ақырын бас.',
    correct: 'Жарайсың. Көбелек гүлге жақындады.',
    retry: 'Асықпа. Келесі сан тұрған жапырақты бас.',
    victory: 'Керемет. Көбелек гүлге жайлап қонды.',
  },
  {
    id: 'inclusive_4_01',
    worldId: 'inclusive',
    intro: 'Тыныш аспанға қара. Баяу қозғалған алтын жұлдыздарды асықпай түрт.',
    correct: 'Өте жақсы. Жұлдыз ақырын жанды.',
    retry: 'Асықпа. Алтын жұлдызды көзбен бақылап түрт.',
    victory: 'Бәрекелді. Төрт жұлдызды сабырмен жинадың.',
  },
  {
    id: 'inclusive_4_02',
    worldId: 'inclusive',
    intro: 'Төрт суреттің дәл сыңарын тап. Сенің қолыңнан келеді.',
    correct: 'Дұрыс. Жұптар әдемі қосылды.',
    retry: 'Асықпай, екі суретті салыстырып қара.',
    victory: 'Тамаша. Барлық жұптарды тыныш орындадың.',
  },
  {
    id: 'inclusive_4_03',
    worldId: 'inclusive',
    intro: 'Алты картаның орнын есіңде сақта. Сосын үш жұпты ақырын аш.',
    correct: 'Жарайсың. Жұп сәтті табылды.',
    retry: 'Сабыр сақта, карталарды қайта қарап ал.',
    victory: 'Керемет. Барлық үш жұпты да сабырмен таптың.',
  },
  {
    id: 'inclusive_4_04',
    worldId: 'inclusive',
    intro: 'Көбелектің ойындағы гүлге қара. Дәл сондай гүлді ақырын бас.',
    correct: 'Өте жақсы. Көбелек келесі гүлге ұшты.',
    retry: 'Асықпа. Жоғарыдағы кішкентай гүлге қарап бас.',
    victory: 'Ғажап. Көбелек үлкен гүлге аман-есен жетті.',
  },

  // ========================
  // 4. РОБОТОТЕХНИКА ӘЛЕМІ (ROBOTICS)
  // ========================
  {
    id: 'robotics_2_01',
    worldId: 'robotics',
    intro: 'Сәлем, кішкентай инженер! Роботтың денесі мен басын сүйреп орнына қой!',
    correct: 'Шерт-шерт! Бөлшек өз орнына дәл түсті!',
    retry: 'Сұлбаның пішініне қарап қойып көр!',
    victory: 'Алақай! Сенің дос роботың жанданып оянды!',
  },
  {
    id: 'robotics_2_02',
    worldId: 'robotics',
    intro: 'Робот сары жұлдызға жеткісі келеді! «Алға» батырмасын екі рет басып, жасыл түймемен іске қос!',
    correct: 'Керемет! Дәл дұрыс қадам!',
    retry: 'Тағы бір «Алға» қадамын қосып, жасыл түймені басып көрші!',
    victory: 'Жарайсың! Робот тура жолмен жұлдызға жетті!',
  },
  {
    id: 'robotics_2_03',
    worldId: 'robotics',
    intro: 'Доңғалақ пен батарея кезектесіп тұр. Қай бөлшек жетіспейді?',
    correct: 'Дәл таптың! Кезек бойынша батарея келеді!',
    retry: 'Тізбекті қайта оқып көр: доңғалақ, батарея...',
    victory: 'Тамаша! Сен нағыз инженерлік оймен шештің!',
  },
  {
    id: 'robotics_2_04',
    worldId: 'robotics',
    intro: 'Ұйқылы роботты оятып, бөлмені жарық қылайық! Дұрыс затты таңда!',
    correct: 'Дұрыс таптың! Робот қуат алып қуанып қалды!',
    retry: 'Роботқа дәл қазір не қажет екенін ойлан!',
    victory: 'Бәрекелді! Робот оянып, бөлме жарқырады!',
  },
  {
    id: 'robotics_3_01',
    worldId: 'robotics',
    intro: 'Үш ірі бөлшектен жүретін робот жинайық! Басы, денесі және дөңгелегін қой!',
    correct: 'Тамаша! Бөлшек дәл орнына бекіді!',
    retry: 'Сұлбаның пішінін қарап сүйреп қой!',
    victory: 'Керемет инженер! Робот дайын болды!',
  },
  {
    id: 'robotics_3_02',
    worldId: 'robotics',
    intro: 'Жолда үлкен тастар бар! Оңға және төмен тілдерін басып, роботты жасыл батареяға жеткіз!',
    correct: 'Өте жақсы! Дұрыс бағыт таңдадың!',
    retry: 'Жоғарғы жолмен оңға, содан кейін төмен жүріп көрші!',
    victory: 'Тамаша бағдарламашы! Робот кедергіден айналып, батареяға жетті!',
  },
  {
    id: 'robotics_3_03',
    worldId: 'robotics',
    intro: 'Доңғалақ, шам, антенна... Сызбада қай бөлшек түсіп қалды?',
    correct: 'Дұрыс! Тізбектегі жетіспейтін бөлшек табылды!',
    retry: 'Алғашқы үштікті қарап, реттілікті тексер!',
    victory: 'Жарайсың! Робот сызбасын толық жинадың!',
  },
  {
    id: 'robotics_3_04',
    worldId: 'robotics',
    intro: 'Механизм айналуы үшін қай бөлшек керек? Логикамен шеш!',
    correct: 'Керемет! Дөңгелек бөлшек айналып, қуат берді!',
    retry: 'Бөлшектің пішініне қара — қайсысы айналады?',
    victory: 'Тамаша! Барлық механизм сәтті іске қосылды!',
  },
  {
    id: 'robotics_4_01',
    worldId: 'robotics',
    intro: 'Бес бөлшектен нағыз ақылды робот құрастырайық! Әр бөлшекті өз орнына қой!',
    correct: 'Шерт! Бөлшек мықты бекітілді!',
    retry: 'Антенна төбесінде, дөңгелектер астында тұрады!',
    victory: 'Сен нағыз бас инженерсің! Ақылды робот жанданды!',
  },
  {
    id: 'robotics_4_02',
    worldId: 'robotics',
    intro: 'Жолдағы тастарды айналып өтіп, роботты қызғылт зымыранға апар! Бағыт тілдерін ретімен басып, жасыл түймемен іске қос!',
    correct: 'Жарайсың! Қадамдарың өте дәл!',
    retry: 'Алдымен төмен түсіп, содан кейін тастардың астымен оңға бұрылып көрші!',
    victory: 'Ғажап инженер! Робот барлық кедергіден өтіп, зымыранға сәтті жетті!',
  },
  {
    id: 'robotics_4_03',
    worldId: 'robotics',
    intro: 'Қатардың ортасында қандай бөлшек жетіспейді? Логикамен тауып орнат!',
    correct: 'Дәл таптың! Ортадағы тісті доңғалақ орнына түсті!',
    retry: 'Кілт, доңғалақ, батарея кезегін қайта қара!',
    victory: 'Керемет! Инженерлік тізбекті қатесіз шештің!',
  },
  {
    id: 'robotics_4_04',
    worldId: 'robotics',
    intro: 'Ақылды роботтың үш логикалық миссиясы басталды! Дұрыс шешімді тап!',
    correct: 'Керемет шешім! Роботтың миссиясы алға басты!',
    retry: 'Өлшемі мен қасиетіне мұқият қара!',
    victory: 'Сен нағыз робототехника шеберісің! Барлық миссия орындалды!',
  },

  // ========================
  // 5. ТАБИҒАТ ӘЛЕМІ (NATURE)
  // ========================
  {
    id: 'nature_2_01',
    worldId: 'nature',
    intro: 'Қане, табиғаттың сырын бірге ашайық! Көк суда қай жануар жүзеді?',
    correct: 'Дәл солай! Балық мөлдір суда жүзеді!',
    retry: 'Мысық үйде жүреді ғой, суда жүзетін досты бас!',
    victory: 'Жарайсың! Жануарлардың үйін жақсы білесің!',
  },
  {
    id: 'nature_2_02',
    worldId: 'nature',
    intro: 'Құлақ түр! Бұл қандай жануардың немесе табиғаттың дауысы?',
    correct: 'Тамаша! Дыбысты дәл тыңдап таныдың!',
    retry: 'Дыбысты тағы бір рет мұқият тыңдап көр!',
    victory: 'Ғажап! Мысық, жаңбыр мен желдің үнін бәрін таныдың!',
  },
  {
    id: 'nature_2_03',
    worldId: 'nature',
    intro: 'Кішкентай өскін өсіп гүл ашуы үшін не керек? Таңдап бақты өсір!',
    correct: 'Керемет! Су мен күн өскінді гүлдетті!',
    retry: 'Өсімдік өсуі үшін жылы күн мен су керек!',
    victory: 'Алақай! Сенің бақшаңда әдемі гүл өсіп шықты!',
  },
  {
    id: 'nature_2_04',
    worldId: 'nature',
    intro: 'Орман алаңын таза ұстайық! Жердегі бос бөтелкені жасыл жәшікке сал!',
    correct: 'Жарайсың! Орман алаңы тап-таза болды!',
    retry: 'Тірі гүлге тимей, бос бөтелкені таңда!',
    victory: 'Сен табиғаттың нағыз қамқор досысың!',
  },
  {
    id: 'nature_3_01',
    worldId: 'nature',
    intro: 'Орман жануарларын орманға, су жануарларын суға апарып орналастыр!',
    correct: 'Өте жақсы! Жануар өз мекенін тапты!',
    retry: 'Бұл дос суда жүзе ме, әлде орманда ма?',
    victory: 'Керемет! Барлық жануар өз үйіне жетті!',
  },
  {
    id: 'nature_3_02',
    worldId: 'nature',
    intro: 'Табиғат пен жануар дауыстарын тыңда! Қай жануар мен үнді естідің?',
    correct: 'Дәл таптың! Есту зейінің өте мықты екен!',
    retry: 'Батырманы басып дыбысты қайта тыңда!',
    victory: 'Ғажап! Үйректі, жаңбырды және желді түгел таныдың!',
  },
  {
    id: 'nature_3_03',
    worldId: 'nature',
    intro: 'Өсімдіктің өсу кезеңін құрастыр: алдымен дән, сосын өскін, соңында гүл!',
    correct: 'Тамаша! Өсімдік кезекпен өсіп жатыр!',
    retry: 'Алдымен дән, одан соң өскін болатынын есіңе ал!',
    victory: 'Керемет бағбан! Сиқырлы гүл бақшаны көркейтті!',
  },
  {
    id: 'nature_3_04',
    worldId: 'nature',
    intro: 'Қоқысты жасыл жәшікке, өсімдіктерді таза бақшаға бөліп орналастыр!',
    correct: 'Жарайсың! Табиғатты ластанудан қорғадың!',
    retry: 'Бұл зат жәшікке салына ма, әлде бақта өсе ме?',
    victory: 'Тамаша! Сен табиғатты қорғайтын нағыз дос екенсің!',
  },
  {
    id: 'nature_4_01',
    worldId: 'nature',
    intro: 'Орман, Су және Аспан! Алты жануарды өз тіршілік ортасына сұрыпта!',
    correct: 'Дұрыс! Бұл жануар өз мекенін тапты!',
    retry: 'Ол орманда жүре ме, суда жүзе ме, әлде ұша ма?',
    victory: 'Тамаша эколог! Барлық алты жануар өз үйіне қонды!',
  },
  {
    id: 'nature_4_02',
    worldId: 'nature',
    intro: 'Құс сайрауын, жаңбыр тамшысын және жел үнін кезекпен тыңдап тап!',
    correct: 'Керемет! Табиғаттың үнін бірден таныдың!',
    retry: 'Құлақ түріп, дыбысты тағы тыңдап көр!',
    victory: 'Бәрекелді! Табиғаттың барлық үнін қатесіз ажыраттың!',
  },
  {
    id: 'nature_4_03',
    worldId: 'nature',
    intro: 'Сиқырлы бақты рет-ретімен өсірейік: дән отырғыз, су құй, күн шақыр, гүлді аш!',
    correct: 'Өте керемет! Бақшаң жайнап өсіп келеді!',
    retry: 'Ретке қара: дән, су, күн сәулесі, сосын гүл!',
    victory: 'Ғажайып бақша! Сен нағыз табиғат шеберісің!',
  },
  {
    id: 'nature_4_04',
    worldId: 'nature',
    intro: 'Қалдықтарды сұрыптайық: пластик, қағаз және табиғи заттарды өз жәшігіне сал!',
    correct: 'Тамаша! Дұрыс жәшікке сұрыптадың!',
    retry: 'Заттың неден жасалғанына мұқият қара!',
    victory: 'Сен нағыз табиғат қорғаушысысың! Қаламыз тап-таза!',
  },

  // ========================
  // 6. ЗЕРДЕЛІ ОЙЫНДАР ӘЛЕМІ (SMART / ЛОГИКА)
  // ========================
  {
    id: 'smart_2_01',
    worldId: 'smart',
    intro: 'Жақсылап ойлан! Қай себетте алма көп? Содан соң екі жұлдызды тап!',
    correct: 'Алақай! Сен салыстыру мен санауды тамаша білесің!',
    retry: 'Суретке қарап, себеттегі заттарды санап көрші!',
    victory: 'Жарайсың! Көп пен азды, екі санын дәл таптың!',
  },
  {
    id: 'smart_2_02',
    worldId: 'smart',
    intro: 'Пішіндер қаласына қош келдің! Сағат пішінін тап та, кішкентай үй құрастыр!',
    correct: 'Керемет! Пішінді дәл танып, үйдің бөлшегін қойдың!',
    retry: 'Пішіннің бұрыштарына қарап ойлан!',
    victory: 'Тамаша сәулетші! Пішіндерден әдемі үй салдың!',
  },
  {
    id: 'smart_2_03',
    worldId: 'smart',
    intro: 'Екі допқа қара! Қай доп үлкен? Үлкен допты тауып бас!',
    correct: 'Дәл таптың! Қызыл доп үлкен екен!',
    retry: 'Екеуін салыстыр, қайсысы ірірек?',
    victory: 'Бәрекелді! Өлшемді салыстыруды тамаша орындадың!',
  },
  {
    id: 'smart_2_04',
    worldId: 'smart',
    intro: 'Алма, банан, алма... Келесі қай жеміс тұруы керек? Ойланып тап!',
    correct: 'Дұрыс! Кезек бойынша сары банан келеді!',
    retry: 'Жемістердің кезегін дауыстап санап көрші!',
    victory: 'Керемет! Реттілік жұмбағын тез шештің!',
  },
  {
    id: 'smart_3_01',
    worldId: 'smart',
    intro: 'Себеттерді салыстыр, таразыны теңестір және үш алманы санап көрсет!',
    correct: 'Өте зерексің! Салыстыру мен теңестіру дұрыс!',
    retry: 'Әр себеттегі жемісті бір-бірден санап көр!',
    victory: 'Тамаша математик! Сандарды салыстыруды үздік меңгердің!',
  },
  {
    id: 'smart_3_02',
    worldId: 'smart',
    intro: 'Түрлі 3D суреттердің пішінін тап та, қаладағы үй мен күнді орнат!',
    correct: 'Жарайсың! Пішін өз орнына дәл түсті!',
    retry: 'Алдымен үйдің қабырғасын, сосын шатырын қой!',
    victory: 'Ғажап! Пішіндер қаласы сенің қолыңмен жарқырады!',
  },
  {
    id: 'smart_3_03',
    worldId: 'smart',
    intro: 'Төрт пішінге қара! Үшеуі дөңгелек, ал біреуі өзгеше! Қайсысы артық?',
    correct: 'Дәл солай! Көк шаршы пішіні бойынша артық!',
    retry: 'Түсіне емес, пішініне мұқият қара!',
    victory: 'Керемет логика! Сен өте алғырсың!',
  },
  {
    id: 'smart_3_04',
    worldId: 'smart',
    intro: 'Күн, бұлт, жұлдыз, күн, бұлт... Келесі қай сурет келеді?',
    correct: 'Дұрыс! Күн-бұлт-жұлдыз кезегін дәл таптың!',
    retry: 'Алдыңғы үштікті қайта қарап көрші!',
    victory: 'Тамаша! Сенің логикалық ойлауың өте жақсы!',
  },
  {
    id: 'smart_4_01',
    worldId: 'smart',
    intro: 'Жақсылап ойлан! Сенің қолыңнан келеді! Себетті салыстыр, таразыны теңестір, 5 жұлдызды тап!',
    correct: 'Керемет логика! Сандарды салыстырып, теңдікті дәл таптың!',
    retry: 'Жұлдыздарды саусақпен санап, таразыны тексеріп көр!',
    victory: 'Данышпансың! Сен математика мен логиканы үздік меңгердің!',
  },
  {
    id: 'smart_4_02',
    worldId: 'smart',
    intro: '3D фотолардағы пішіндерді тауып, Пішіндер қаласында сәнді үйді ретімен сал!',
    correct: 'Дәл солай! 3D пішінді тамаша ажыраттың!',
    retry: 'Алдымен іргетас-қабырға, сосын шатыр, есік пен терезе қойылады!',
    victory: 'Ғажап сәулетші! Пішіндер қаласын көркем етіп тұрғыздың!',
  },
  {
    id: 'smart_4_03',
    worldId: 'smart',
    intro: 'Алты суретке қара! Бесеуі аспанда ұшады, біреуі ұша алмайды. Артығын тап!',
    correct: 'Бәрекелді! Ауыр тас аспанда ұша алмайды!',
    retry: 'Қайсысының қанаты да, қозғалтқышы да жоқ? Ойлан!',
    victory: 'Тамаша талдау! Логика әлемінің нағыз білгірісің!',
  },
  {
    id: 'smart_4_04',
    worldId: 'smart',
    intro: 'Шаршы, шаршы, үшбұрыш, шаршы, шаршы... Соңғы орынға қай пішін келеді?',
    correct: 'Тамаша! Күрделі А-А-Б тізбегін дәл шештің!',
    retry: 'Екі шаршыдан кейін қай пішін тұратынын қара!',
    victory: 'Сен нағыз данышпан зерттеушісің! Барлық логиканы шештің!',
  },
];

const EXTRA_STAGE_ENTRIES: AudioManifestEntry[] = [
  // Stage-specific Kazakh voices for multi-stage games (Жұмбақ зертхана & Жоғалған түсті тап)
  {
    key: 'lab_4_02_q1',
    fileName: 'researcher_game2_question1.mp3',
    worldId: 'lab',
    activityId: 'lab_4_02',
    cueType: 'stage',
    textKk: 'Темір заттарды өзіне тартатын құрал қалай аталады?',
    ...WORLD_VOICE_STYLE.lab,
  },
  {
    key: 'lab_4_02_q2',
    fileName: 'researcher_game2_question2.mp3',
    worldId: 'lab',
    activityId: 'lab_4_02',
    cueType: 'stage',
    textKk: 'Ұсақ заттарды үлкейтіп көруге не көмектеседі?',
    ...WORLD_VOICE_STYLE.lab,
  },
  {
    key: 'lab_4_02_q3',
    fileName: 'researcher_game2_question3.mp3',
    worldId: 'lab',
    activityId: 'lab_4_02',
    cueType: 'stage',
    textKk: 'Өсімдікті суаруға не қажет?',
    ...WORLD_VOICE_STYLE.lab,
  },
  {
    key: 'lab_4_02_q4',
    fileName: 'researcher_game2_question4.mp3',
    worldId: 'lab',
    activityId: 'lab_4_02',
    cueType: 'stage',
    textKk: 'Ауа температурасын немен өлшейміз?',
    ...WORLD_VOICE_STYLE.lab,
  },
  {
    key: 'lab_4_02_q5',
    fileName: 'researcher_game2_question5.mp3',
    worldId: 'lab',
    activityId: 'lab_4_02',
    cueType: 'stage',
    textKk: 'Өте кішкентай заттарды зерттеуге не көмектеседі?',
    ...WORLD_VOICE_STYLE.lab,
  },
  {
    key: 'colors_4_04_q1',
    fileName: 'colors_4_04_q1.mp3',
    worldId: 'colors',
    activityId: 'colors_4_04',
    cueType: 'stage',
    textKk: 'Шарлардың ретіне қара! Қызыл, көк, қызыл... Соңғы шардың түсі қандай?',
    ...WORLD_VOICE_STYLE.colors,
  },
  {
    key: 'colors_4_04_q2',
    fileName: 'colors_4_04_q2.mp3',
    worldId: 'colors',
    activityId: 'colors_4_04',
    cueType: 'stage',
    textKk: 'Гүлдің үстіндегі көбелекке қарашы! Осы гүлдің қай түсі жоғалды?',
    ...WORLD_VOICE_STYLE.colors,
  },
  {
    key: 'colors_4_04_q3',
    fileName: 'colors_4_04_q3.mp3',
    worldId: 'colors',
    activityId: 'colors_4_04',
    cueType: 'stage',
    textKk: 'Машинаның ізімен гаражға қара! Бұл машина қай түсті гараждан шықты?',
    ...WORLD_VOICE_STYLE.colors,
  },
  {
    key: 'colors_4_04_q4',
    fileName: 'colors_4_04_q4.mp3',
    worldId: 'colors',
    activityId: 'colors_4_04',
    cueType: 'stage',
    textKk: 'Жемістің жанындағы шырынға қара! Стақандағы шырын түсі қандай?',
    ...WORLD_VOICE_STYLE.colors,
  },
  {
    key: 'colors_4_04_q5',
    fileName: 'colors_4_04_q5.mp3',
    worldId: 'colors',
    activityId: 'colors_4_04',
    cueType: 'stage',
    textKk: 'Көбелектің екі қанатын салыстыр! Бос қанатқа қай түс жетіспейді?',
    ...WORLD_VOICE_STYLE.colors,
  },
  // Dedicated animal & nature voice prompt keys
  {
    key: 'animal_cow',
    fileName: 'animal_cow.mp3',
    worldId: 'nature',
    cueType: 'sound',
    textKk: 'Мө-ө-ө! Бұл — сиыр.',
    ...WORLD_VOICE_STYLE.nature,
  },
  {
    key: 'animal_sheep',
    fileName: 'animal_sheep.mp3',
    worldId: 'nature',
    cueType: 'sound',
    textKk: 'Мә-ә-ә! Бұл — қой.',
    ...WORLD_VOICE_STYLE.nature,
  },
  {
    key: 'animal_cat',
    fileName: 'animal_cat.mp3',
    worldId: 'nature',
    cueType: 'sound',
    textKk: 'Мияу-мияу! Бұл — мысық.',
    ...WORLD_VOICE_STYLE.nature,
  },
  {
    key: 'animal_dog',
    fileName: 'animal_dog.mp3',
    worldId: 'nature',
    cueType: 'sound',
    textKk: 'Аф-аф! Бұл — күшік.',
    ...WORLD_VOICE_STYLE.nature,
  },
  {
    key: 'animal_horse',
    fileName: 'animal_horse.mp3',
    worldId: 'nature',
    cueType: 'sound',
    textKk: 'И-һо-һо! Бұл — жылқы.',
    ...WORLD_VOICE_STYLE.nature,
  },
  {
    key: 'animal_bird',
    fileName: 'animal_bird.mp3',
    worldId: 'nature',
    cueType: 'sound',
    textKk: 'Шиқ-шиқ! Бұл — құс.',
    ...WORLD_VOICE_STYLE.nature,
  },
  {
    key: 'robotics_coding_obstacle',
    fileName: 'robotics_coding_obstacle.mp3',
    worldId: 'robotics',
    cueType: 'retry',
    textKk: 'Ой, алдымызда кедергі бар! Бос торкөзге қарай басқа бағыт таңдап көрші!',
    ...WORLD_VOICE_STYLE.robotics,
  },
];

const PLATFORM_AND_WORLD_ENTRIES: AudioManifestEntry[] = [
  {
    key: 'welcome',
    fileName: 'welcome_intro.mp3',
    worldId: 'platform',
    cueType: 'world',
    textKk: 'Сәлем, кішкентай досым! Балабум сиқырлы әлеміне қош келдің! Қане, қалаған әлемді таңдап бірге ойнайық!',
    ...WORLD_VOICE_STYLE.platform,
  },
  {
    key: 'world_lab',
    fileName: 'researcher_welcome.mp3',
    worldId: 'lab',
    cueType: 'world',
    textKk: 'Сәлем, жас зерттеуші! Қош келдің! Бүгін біз қызықты тапсырмалар орындаймыз. Заттарды зерттеп, жұмбақтардың шешімін табамыз. Дайынсың ба? Ендеше, бастайық!',
    ...WORLD_VOICE_STYLE.lab,
  },
  {
    key: 'world_colors',
    fileName: 'world_colors_intro.mp3',
    worldId: 'colors',
    cueType: 'world',
    textKk: 'Қандай әдемі! Түстер әлеміне қош келдің! Өзіңнің өнерің мен қиялыңды көрсет!',
    ...WORLD_VOICE_STYLE.colors,
  },
  {
    key: 'world_inclusive',
    fileName: 'world_inclusive_intro.mp3',
    worldId: 'inclusive',
    cueType: 'world',
    textKk: 'Ерекше әлемге қош келдің. Асықпай орында. Сенің қолыңнан бәрі келеді.',
    ...WORLD_VOICE_STYLE.inclusive,
  },
  {
    key: 'world_robotics',
    fileName: 'world_robotics_intro.mp3',
    worldId: 'robotics',
    cueType: 'world',
    textKk: 'Робототехника әлеміне қош келдің! Бүгін ақылды роботтар құрастырып, жол көрсетеміз!',
    ...WORLD_VOICE_STYLE.robotics,
  },
  {
    key: 'world_nature',
    fileName: 'world_nature_intro.mp3',
    worldId: 'nature',
    cueType: 'world',
    textKk: 'Қане, табиғаттың сырын бірге ашайық! Жануарлар мен өсімдіктер әлемі сені күтіп тұр!',
    ...WORLD_VOICE_STYLE.nature,
  },
  {
    key: 'world_smart',
    fileName: 'world_smart_intro.mp3',
    worldId: 'smart',
    cueType: 'world',
    textKk: 'Зерделі ойындар әлеміне қош келдің! Жақсылап ойлан, сенің қолыңнан келеді!',
    ...WORLD_VOICE_STYLE.smart,
  },
];

const GENERATED_ACTIVITY_ENTRIES: AudioManifestEntry[] = ACTIVITY_AUDIO_SPECS.flatMap((spec) => {
  const style = WORLD_VOICE_STYLE[spec.worldId];
  return [
    {
      key: spec.id,
      fileName: spec.fileNames?.intro ?? `${spec.id}_intro.mp3`,
      worldId: spec.worldId,
      activityId: spec.id,
      cueType: 'intro',
      textKk: spec.intro,
      ...style,
    },
    {
      key: `${spec.id}_correct`,
      fileName: spec.fileNames?.correct ?? `${spec.id}_correct.mp3`,
      worldId: spec.worldId,
      activityId: spec.id,
      cueType: 'correct',
      textKk: spec.correct,
      ...style,
    },
    {
      key: `${spec.id}_retry`,
      fileName: spec.fileNames?.retry ?? `${spec.id}_retry.mp3`,
      worldId: spec.worldId,
      activityId: spec.id,
      cueType: 'retry',
      textKk: spec.retry,
      ...style,
    },
    {
      key: `${spec.id}_victory`,
      fileName: spec.fileNames?.victory ?? `${spec.id}_victory.mp3`,
      worldId: spec.worldId,
      activityId: spec.id,
      cueType: 'victory',
      textKk: spec.victory,
      ...style,
    },
  ];
});

export const AUDIO_MANIFEST: AudioManifestEntry[] = [
  ...PLATFORM_AND_WORLD_ENTRIES,
  ...GENERATED_ACTIVITY_ENTRIES,
  ...EXTRA_STAGE_ENTRIES,
];

export const AUDIO_MANIFEST_MAP: Record<string, AudioManifestEntry> = Object.fromEntries(
  AUDIO_MANIFEST.map((entry) => [entry.key, entry])
);

export function getAudioManifestEntry(key: string): AudioManifestEntry | undefined {
  return AUDIO_MANIFEST_MAP[key];
}

export function getCueKey(activityId: string, cueType: 'intro' | 'correct' | 'retry' | 'victory'): string {
  return cueType === 'intro' ? activityId : `${activityId}_${cueType}`;
}
