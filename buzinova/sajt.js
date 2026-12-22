/* ВСЁ СОДЕРЖАНИЕ САЙТА ЗДЕСЬ. Остальные файлы не менять.
   Источники, 22.12.2026:
   - цены, длительность, адрес, часы, рейтинг: https://booksy.com/pl-pl/366778_buzinova_salon-kosmetyczny_8820_krakow
   - имя, тексты, фото: Instagram @buzinova.beauty (скриншоты)
   Отзывы с Booksy не перенесены: нужно согласие Инны. Телефона в источниках нет. */
window.SAJT = {
  primer: false,
  nazvanie: 'BuziNova Beauty',
  chto: 'kosmetolog Inna Popyk, Kraków',
  logo: ['BuziNova', 'Beauty'],

  kontakty: {
    telefon: '',
    telegram: '',
    whatsapp: '',
    instagram: 'buzinova.beauty',
    onlajnZapis: 'https://buzinova.booksy.com/a',
    adres: 'Słomiana 17, 30-313 Kraków',
    chasy: 'pon.-sob. 9:00-19:00'
  },
  zayavka: '',

  video: {
    glavnoe: './media/glavnoe.mp4', glavnoeTel: './media/glavnoe-tel.mp4',
    vtoroe: './media/vtoroe.mp4', vtoroeTel: './media/vtoroe-tel.mp4'
  },

  shablon: {
    t2: 'Cennik', t3: 'Menu', t4: '[ REZERWACJA ]', t5: 'Kosmetolog', t6: 'w Krakowie', t7: 'UMÓW WIZYTĘ', t8: '+',
    t54: 'Umów wizytę', t55: 'Inna Popyk, kosmetolog', t58: 'pon.-sob. 9:00-19:00',
    t60: 'Kontakt', t61: 'Instagram', t62: 'Rezerwacja w Booksy', t63: 'Jak dojechać', t64: 'Nie wiesz, który zabieg wybrać?', t65: 'Napisz do Inny na Instagramie i opisz swoją skórę.', t66: '', t67: 'NAPISZ WIADOMOŚĆ', t68: '+'
  },
  podZagolovkom: ['Zabiegi i pielęgnacja twarzy', 'Inna Popyk. Ocena 5,0 w Booksy, 7 opinii.'],

  smysly: [
    { k: 'Masaż twarzy', b: 'Kobido 180 zł', t: '50 minut' },
    { k: 'Mezoterapia', b: 'Mikroigłowa 300 zł', t: '1 godzina' },
    { k: 'Oczyszczanie', b: 'Peelingi od 150 zł', t: 'kawitacyjny, chemiczny, enzymatyczny' },
    { k: 'Rezerwacja', b: 'Termin wybierasz w Booksy', t: 'Słomiana 17, Kraków' }
  ],

  kartochki: [
    { title: 'Masaż twarzy', sub: 'Kobido i masaż z maseczką', price: 'od 180 zł', go: 'Cennik', href: 'masaz', img: './media/masaz.webp', alt: 'Masaż twarzy' },
    { title: 'Mezoterapia', sub: 'mikroigłowa, igłowa, włosów', price: 'od 300 zł', go: 'Cennik', href: 'mezoterapia', img: './media/mezoterapia.webp', alt: 'Zabieg mezoterapii mikroigłowej' },
    { title: 'Oczyszczanie', sub: 'peelingi, mikrodermabrazja', price: 'od 130 zł', go: 'Cennik', href: 'oczyszczanie', img: './media/peeling.webp', alt: 'Skóra twarzy z bliska' },
    { title: 'Pielęgnacja', sub: 'karboksyterapia, maski', price: 'od 85 zł', go: 'Cennik', href: 'pielegnacja', img: './media/pielegnacja.webp', alt: 'Ampułki i kosmetyki w gabinecie' },
    { title: 'Wybierz termin', sub: 'rezerwacja online w Booksy', price: 'pon.-sob.', go: 'Umów wizytę', href: 'zapis', img: './media/twarz.webp', alt: 'Twarz podczas zabiegu', dark: true }
  ],

  cifry: {
    zagolovok: 'Poznajmy się', tekst: 'Kosmetolog i Beauty Expert Mary Kay. Specjalizuję się w masażu Kobido i świadomej pielęgnacji skóry.',
    foto: [['./media/inna.webp', 'Inna Popyk, kosmetolog'], ['./media/masaz.webp', 'Masaż twarzy'], ['./media/pielegnacja.webp', 'Pielęgnacja'], ['./media/peeling.webp', 'Skóra twarzy z bliska']],
    masterov: 'Inna', masterovSlovo: 'Popyk', komanda: ['masaż Kobido', 'mezoterapia', 'oczyszczanie', 'karboksyterapia', 'makijaż'],
    otzyvov: '', otzyvovSlovo: '', otzyvovOtkuda: '',
    chasy: '9:00-19:00', chasySlovo: 'pon.-sob.', chasovVDen: '10 h', vyhodnye: 'nd. wolna', vyhodnyeDni: [7],
    otkrytie: '9:00', zakrytie: '19:00',
    doroga: '', dorogaSlovo: '', otkuda: '', skolkoIdti: ''
  },

  napravleniya: [
    { slug: 'masaz', nav: 'Masaż twarzy', tip: 'masaz', h1: 'Masaż twarzy i Kobido', from: 'od 180 zł', intro: 'Płynne, spokojne ruchy dłoni. Kobido to moja specjalizacja.', cover: './media/masaz.webp', photos: [], key: [0, 1, 2], note: '',
      rows: [['Masaż Kobido', '50 min', '180 zł'], ['Masaż twarzy', '45 min', '220 zł'], ['Masaż Kobido + maseczka', '1 h 5 min', '230 zł']], masters: [], faq: [] },
    { slug: 'mezoterapia', nav: 'Mezoterapia', tip: 'mezoterapia', h1: 'Mezoterapia', from: 'od 300 zł', intro: 'Nie wiesz, czy to zabieg dla Ciebie? Zacznij od konsultacji.', cover: './media/mezoterapia.webp', photos: [], key: [0, 1, 2], note: '',
      rows: [['Mezoterapia mikroigłowa', '1 h', '300 zł'], ['Mezoterapia igłowa + karboksyterapia', '1 h 15 min', '450 zł'], ['Mezoterapia włosów', '30 min', '300 zł']], masters: [], faq: [] },
    { slug: 'oczyszczanie', nav: 'Oczyszczanie', tip: 'oczyszczanie', h1: 'Oczyszczanie i peelingi', from: 'od 130 zł', intro: 'Peelingi, mikrodermabrazja i oczyszczanie manualne. Peeling enzymatyczny jest delikatny: bez szczypania i łuszczenia.', cover: './media/peeling.webp', photos: [], key: [0, 1, 2], note: '',
      rows: [['Peeling kawitacyjny', '40 min', '150 zł'], ['Peeling enzymatyczny', '1 h 30 min', '200 zł'], ['Mikrodermabrazja', '45 min', '130 zł'], ['Peeling chemiczny', '30 min', '150 zł'], ['Oczyszczanie manualne twarzy', '1 h', '200 zł'], ['Peeling kawitacyjny + maseczka', '45 min', '225 zł'], ['Mikrodermabrazja + maseczka', '40 min', '220 zł'], ['Oczyszczanie manualne + maseczka', '1 h 30 min', '270 zł']], masters: [], faq: [] },
    { slug: 'pielegnacja', nav: 'Pielęgnacja', tip: 'pielegnacja', h1: 'Zabiegi pielęgnacyjne', from: 'od 85 zł', intro: 'Zabiegi na twarz, karboksyterapia i maski dobrane do typu cery.', cover: './media/pielegnacja.webp', photos: [], key: [0, 1, 2], note: '',
      rows: [['Zabiegi na twarz', '1 h', '200 zł'], ['Karboksyterapia', '45 min', '200 zł'], ['Stymulacja i ujędrnianie skóry twarzy', '45 min', '180 zł'], ['Karboksyterapia + maseczka', '1 h', '250 zł'], ['Maska alginatowa', '30 min', '85 zł']], masters: [], faq: [] },
    { slug: 'konsultacja', nav: 'Konsultacja i makijaż', tip: 'konsultacja', h1: 'Konsultacja i makijaż', from: '20 minut', intro: 'Podczas konsultacji obejrzę Twoją skórę i zaplanujemy kolejne kroki.', cover: './media/twarz.webp', photos: [], key: [1, 2], note: '',
      rows: [['Konsultacja kosmetologiczna', '20 min', ''], ['Makijaż', '30 min', '100 zł'], ['Depilacja nosa i wąsika', '30 min', '70 zł']], masters: [], faq: [] }
  ],
  opros: [],

  raboty: [], mastera: [], otzyvy: [], otzyvyZagolovok: 'Opinie',

  teksty: {
    'Что можно сделать в салоне': 'Zabiegi na twarz',
    'Все цены': 'Cały cennik',
    'Цены на услуги': 'Cennik',
    'Цены': 'Cennik',
    'Выберите направление и время или спросите свободное окно.': 'Wybierz rodzaj zabiegu, a wolny termin znajdziesz w Booksy.',
    'Запись и дорога': 'Wizyta i dojazd',
    'Выбрать время онлайн': 'Umów wizytę w Booksy',
    'Выбрать время': 'Umów wizytę',
    'ВЫБРАТЬ ВРЕМЯ ОНЛАЙН': 'UMÓW WIZYTĘ',
    'ВЫБРАТЬ ВРЕМЯ': 'UMÓW WIZYTĘ',
    'КАК ДОБРАТЬСЯ': 'JAK DOJECHAĆ',
    'Быстрая запись': 'Szybka rezerwacja',
    'Направления': 'Rodzaje zabiegów',
    'Другие направления': 'Inne zabiegi',
    'в салоне': 'w gabinecie',
    'все детали': 'szczegóły',
    'Частые вопросы': 'Częste pytania',
    'Подобрать время': 'Jak się umówić',
    'Контакты': 'Kontakt',
    'Меню': 'Menu',
    'Закрыть меню': 'Zamknij menu',
    'На главную': 'Strona główna',
    'Главная': 'Strona główna',
    'Вы здесь': 'Jesteś tutaj',
    'Адрес': 'Adres', 'Часы': 'Godziny', 'Телефон': 'Telefon', 'ПРОЛОЖИТЬ МАРШРУТ': 'WYZNACZ TRASĘ', 'Салон на карте': 'Gabinet na mapie',
    'Позвонить': 'Zadzwoń',
    // блоки, которые сейчас скрыты: появятся с мессенджером, часами, работами
    'Цену этого направления подскажет администратор.': 'Wolne terminy znajdziesz w Booksy.',
    'первая запись': 'otwarcie',
    'салон закрывается': 'zamknięcie',
    'Свободные окна': 'Wolne terminy',
    'Подобрать время за 3 шага': 'Umów się w 3 krokach',
    'Выберите услугу и день: сообщение администратору составится само.': 'Wybierz zabieg i dzień, a wiadomość ułoży się sama.',
    'Что хотите сделать': 'Jaki zabieg wybierasz',
    'Когда удобно?': 'Kiedy Ci pasuje?',
    'Назад': 'Wstecz',
    'Как вас зовут?': 'Jak masz na imię?',
    'Имя': 'Imię',
    'Сегодня': 'Dzisiaj',
    'Завтра': 'Jutro',
    'На этой неделе': 'W tym tygodniu',
    'Другой день': 'Inny dzień',
    'Добрый день! Хочу записаться:': 'Dzień dobry! Chcę umówić się na:',
    'Когда удобно:': 'Pasuje mi:',
    'Меня зовут': 'Mam na imię',
    'Подскажите свободное время, пожалуйста.': 'Proszę o wolny termin.',
    'Текст скопирован: вставьте его в чат.': 'Tekst skopiowany: wklej go do rozmowy.',
    'ОТПРАВИТЬ В TELEGRAM': 'WYŚLIJ WIADOMOŚĆ',
    'СПРОСИТЬ ОКНО': 'ZAPYTAJ O TERMIN',
    'НАПИСАТЬ В TELEGRAM': 'NAPISZ WIADOMOŚĆ',
    'Написать в Telegram': 'Napisz wiadomość',
    'Работы': 'Efekty',
    'Работы мастеров': 'Efekty zabiegów',
    'Работы, сделанные в салоне.': 'Zabiegi wykonane w gabinecie.',
    'работа мастера': 'efekt zabiegu',
    'Мастера': 'Kosmetolog',
    'К кому записаться': 'Kosmetolog',
    'Мастера салона и их направления.': 'Poznaj osobę, która zajmie się Twoją skórą.',
    'отзывов': 'opinii',
    'Пн': 'Pn',
    'в понедельник': 'w poniedziałek',
    'Вт': 'Wt',
    'во вторник': 'we wtorek',
    'Ср': 'Śr',
    'в среду': 'w środę',
    'Чт': 'Cz',
    'в четверг': 'w czwartek',
    'Пт': 'Pt',
    'в пятницу': 'w piątek',
    'Сб': 'So',
    'в субботу': 'w sobotę',
    'Вс': 'Nd',
    'в воскресенье': 'w niedzielę'
  }
};
