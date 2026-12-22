/* ВСЁ СОДЕРЖАНИЕ САЙТА ЗДЕСЬ. Остальные файлы не менять.
   Источник: скриншоты Instagram @buzinova.beauty от 22.12.2026 (шапка профиля, обложки постов, листовка в кадре).
   Нет в источнике, поэтому нет и на сайте: цены, длительность, адрес кабинета, часы, телефон, отзывы. */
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
    adres: '',                           // город, улица, дом: появится адрес, маршрут и карта
    chasy: ''
  },
  zayavka: '',

  video: {
    glavnoe: './media/glavnoe.mp4', glavnoeTel: './media/glavnoe-tel.mp4',
    vtoroe: './media/vtoroe.mp4', vtoroeTel: './media/vtoroe-tel.mp4'
  },

  shablon: {
    t2: 'Zabiegi', t3: 'Menu', t4: '[ REZERWACJA ]', t5: 'Kosmetolog', t6: 'w Krakowie', t7: 'UMÓW WIZYTĘ', t8: '+',
    t54: 'Umów wizytę', t55: 'Inna Popyk, kosmetolog', t58: 'Kraków',
    t60: 'Kontakt', t61: 'Instagram', t62: 'Rezerwacja w Booksy', t63: 'Jak się umówić', t64: 'Nie wiesz, który zabieg wybrać?', t65: 'Napisz do Inny na Instagramie i opisz swoją skórę.', t66: '', t67: 'NAPISZ WIADOMOŚĆ', t68: '+'
  },
  podZagolovkom: ['Zabiegi i pielęgnacja twarzy', 'Inna Popyk. Podkreślam naturalne piękno.'],

  smysly: [
    { k: 'Przebarwienia', b: 'Plamy na twarzy', t: 'zacznij od konsultacji' },
    { k: 'Mezoterapia', b: 'Mezoterapia mikroigłowa', t: 'zabieg na twarz' },
    { k: 'Peeling', b: 'Peeling enzymatyczny', t: 'delikatny, bez szczypania i łuszczenia' },
    { k: 'Rezerwacja', b: 'Termin wybierasz w Booksy', t: 'online, o dowolnej porze' }
  ],

  kartochki: [
    { title: 'Mezoterapia', sub: 'mikroigłowa, na twarz', price: '', go: 'Zobacz', href: 'mezoterapia', img: './media/mezoterapia.webp', alt: 'Zabieg mezoterapii mikroigłowej' },
    { title: 'Peelingi', sub: 'enzymatyczny i kawitacyjny', price: '', go: 'Zobacz', href: 'peeling', img: './media/peeling.webp', alt: 'Skóra twarzy z bliska' },
    { title: 'Masaż twarzy', sub: 'chwila dla skóry i dla Ciebie', price: '', go: 'Zobacz', href: 'masaz', img: './media/masaz.webp', alt: 'Masaż twarzy' },
    { title: 'Pielęgnacja', sub: 'karboksyterapia, maski algowe', price: '', go: 'Zobacz', href: 'pielegnacja', img: './media/pielegnacja.webp', alt: 'Ampułki i krem' },
    { title: 'Wybierz termin', sub: 'rezerwacja online w Booksy', price: '', go: 'Umów wizytę', href: 'zapis', img: './media/twarz.webp', alt: 'Twarz podczas zabiegu', dark: true }
  ],

  cifry: {
    zagolovok: 'Poznajmy się', tekst: 'Inna Popyk, kosmetolog i Beauty Expert Mary Kay w Krakowie.',
    foto: [['./media/inna.webp', 'Inna Popyk, kosmetolog'], ['./media/masaz.webp', 'Masaż twarzy'], ['./media/pielegnacja.webp', 'Pielęgnacja'], ['./media/peeling.webp', 'Skóra twarzy z bliska']],
    masterov: 'Inna', masterovSlovo: 'Popyk', komanda: ['mezoterapia', 'peelingi', 'masaż twarzy', 'karboksyterapia', 'maski algowe'],
    otzyvov: '', otzyvovSlovo: '', otzyvovOtkuda: '',
    chasy: '', chasySlovo: '', chasovVDen: '', vyhodnye: '', vyhodnyeDni: [],
    otkrytie: '', zakrytie: '',
    doroga: '', dorogaSlovo: '', otkuda: '', skolkoIdti: ''
  },

  napravleniya: [
    { slug: 'mezoterapia', nav: 'Mezoterapia', tip: 'mezoterapia', h1: 'Mezoterapia mikroigłowa', from: 'Cena w Booksy', intro: 'Zabieg na twarz z użyciem mikroigieł. Nie wiesz, czy jest dla Ciebie? Napisz do Inny na Instagramie.', cover: './media/mezoterapia.webp', photos: [], key: [0], note: '',
      rows: [['Mezoterapia mikroigłowa twarzy', '', 'Zabieg']], masters: [], faq: [] },
    { slug: 'peeling', nav: 'Peelingi', tip: 'peeling', h1: 'Peelingi twarzy', from: 'Cena w Booksy', intro: 'Dwa sposoby na oczyszczenie i wygładzenie skóry. Peeling enzymatyczny jest delikatny: bez szczypania i łuszczenia.', cover: './media/peeling.webp', photos: [], key: [0, 1], note: '',
      rows: [['bez szczypania i łuszczenia', '', 'Enzymatyczny'], ['oczyszczanie ultradźwiękami', '', 'Kawitacyjny']], masters: [], faq: [] },
    { slug: 'masaz', nav: 'Masaż twarzy', tip: 'masaz', h1: 'Masaż twarzy', from: 'Cena w Booksy', intro: 'Spokojny zabieg dłońmi. Rodzaj masażu dobierzecie razem na miejscu.', cover: './media/masaz.webp', photos: [], key: [0], note: '',
      rows: [['Masaż dobrany do Twojej skóry', '', 'Masaż']], masters: [], faq: [] },
    { slug: 'pielegnacja', nav: 'Pielęgnacja', tip: 'pielegnacja', h1: 'Zabiegi pielęgnacyjne', from: 'Cena w Booksy', intro: 'Karboksyterapia i maski algowe dobrane do typu cery.', cover: './media/pielegnacja.webp', photos: [], key: [0, 1], note: '',
      rows: [['zabieg pielęgnacyjny na twarz', '', 'Karboksyterapia'], ['dobrane do typu cery', '', 'Maski algowe']], masters: [], faq: [] }
  ],
  opros: [],

  raboty: [], mastera: [], otzyvy: [], otzyvyZagolovok: 'Opinie',

  teksty: {
    'Что можно сделать в салоне': 'Zabiegi na twarz',
    'Все цены': 'Wszystkie zabiegi',
    'Цены на услуги': 'Zabiegi',
    'Цены': 'Zabiegi',
    'Выберите направление и время или спросите свободное окно.': 'Aktualne ceny i wolne terminy są w Booksy.',
    'Запись и дорога': 'Jak się umówić',
    'Выбрать время онлайн': 'Umów wizytę w Booksy',
    'Выбрать время': 'Umów wizytę',
    'ВЫБРАТЬ ВРЕМЯ ОНЛАЙН': 'UMÓW WIZYTĘ',
    'ВЫБРАТЬ ВРЕМЯ': 'UMÓW WIZYTĘ',
    'КАК ДОБРАТЬСЯ': 'KONTAKT',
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
    'Цену этого направления подскажет администратор.': 'Aktualną cenę i wolne terminy znajdziesz w Booksy.',
    'первая запись': 'pierwsza wizyta',
    'салон закрывается': 'koniec pracy',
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
