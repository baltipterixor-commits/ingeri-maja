// Перевод главной (и шапки с подвалом на всех страницах) на эстонский и английский. Переключатель RU / ET / EN
// меняет язык на месте и запоминает выбор. Внутренние страницы пока по-русски – переводится только то, что есть в словаре.
// Перевод сделан для макета; перед запуском его стоит показать носителям языка.
(() => {
  const T = {
    'Дом Ингрии': ['Ingeri Maja', 'House of Ingria'],
    'Светлый режим': ['Hele režiim', 'Light mode'],
    'Яркий режим': ['Ere režiim', 'Bright mode'],
    'Главная': ['Avaleht', 'Home'],
    'Программы': ['Programmid', 'Programmes'],
    'Мастер-классы': ['Töötoad', 'Workshops'],
    'Музей': ['Muuseum', 'Museum'],
    'О нас': ['Meist', 'About us'],
    'События': ['Sündmused', 'Events'],
    'Программа года': ['Aasta programm', 'Programme of the year'],
    'Галерея': ['Galerii', 'Gallery'],
    'Перейти к Narva 2025': ['Narva 2025 lehele', 'Go to Narva 2025'],
    'Магазин': ['Pood', 'Shop'],
    'Контакты': ['Kontakt', 'Contacts'],
    'Культурный центр в Нарве': ['Kultuurikeskus Narvas', 'Cultural centre in Narva'],
    'Знакомит с историей и культурой коренных малочисленных народов Ида-Вирумаа и исторической Ингерманландии – води, ижоры, ингерманландских финнов – и родственных им финно-угорских народов.': [
      'Tutvustab Ida-Virumaa ja ajaloolise Ingerimaa põlisrahvaste – vadjalaste, isurite ja ingerisoomlaste – ning nende soome-ugri hõimurahvaste ajalugu ja kultuuri.',
      'Introducing the history and culture of the small indigenous peoples of Ida-Viru County and historical Ingria – the Votes, the Izhorians and the Ingrian Finns – and their Finno-Ugric kindred peoples.'],
    'Vaksali 19, Нарва': ['Vaksali 19, Narva', 'Vaksali 19, Narva'],
    'на привокзальной площади': ['jaamaesisel väljakul', 'on the station square'],
    'Что у нас можно': ['Mida meil teha saab', 'What you can do here'],
    'Праздники, ремёсла, языки и кухня повторяются из года в год. Точные даты – ближе к делу в афише и соцсетях.': [
      'Pühad, käsitöö, keeled ja köök korduvad aastast aastasse. Täpsed kuupäevad teatame lähemal ajal kuulutustes ja sotsiaalmeedias.',
      'Festivals, crafts, languages and food come back year after year. Exact dates are announced closer to the time on posters and social media.'],
    'Кто мы': ['Kes me oleme', 'Who we are'],
    'по народному календарю': ['rahvakalendri järgi', 'by the folk calendar'],
    'Праздники води, ижоры и ингерманландских финнов': ['Vadjalaste, isurite ja ingerisoomlaste pühad', 'Festivals of the Votes, Izhorians and Ingrian Finns'],
    'Обряды, песни, мастер-классы и общий стол.': ['Kombed, laulud, töötoad ja ühine laud.', 'Rituals, songs, workshops and a shared table.'],
    'май': ['mai', 'May'], 'июнь': ['juuni', 'June'], 'июль': ['juuli', 'July'], 'август': ['august', 'August'],
    '5 октября': ['5. oktoober', '5 October'], 'ноябрь': ['november', 'November'],
    'Рождение Земли': ['Maa sünd', 'Birth of the Earth'],
    'Юханнус': ['Juhannus', 'Juhannus'],
    'Петров день': ['Peetripäev', 'St Peter’s Day'],
    'Ильин день': ['Iljapäev', 'St Elijah’s Day'],
    'День Ингрии': ['Ingerimaa päev', 'Ingria Day'],
    'Катеринин день': ['Kadripäev', 'St Catherine’s Day'],
    'Праздники в программе': ['Pühad programmis', 'Festivals in the programme'],
    'обычно к праздникам': ['tavaliselt pühade ajal', 'usually around festivals'],
    'Ремёсла': ['Käsitöö', 'Crafts'],
    'Печать узоров деревянными штампами, плетение поясов, обрядовые куклы – для взрослых и детей.': [
      'Mustrite trükkimine puitpitsatitega, vöö punumine, rituaalnukud – täiskasvanutele ja lastele.',
      'Printing patterns with wooden stamps, belt weaving, ritual dolls – for adults and children.'],
    'чаще осенью': ['sagedamini sügisel', 'mostly in autumn'],
    'Языки': ['Keeled', 'Languages'],
    'Водский, ижорский, карельский, ингерманландско-финский: история и первые слова. Знаний не нужно.': [
      'Vadja, isuri, karjala ja ingerisoome keel: ajalugu ja esimesed sõnad. Eelteadmisi pole vaja.',
      'Votic, Izhorian, Karelian and Ingrian Finnish: history and first words. No prior knowledge needed.'],
    'В программе': ['Programmis', 'In the programme'],
    'вечером после праздника': ['õhtul pärast püha', 'in the evening after a festival'],
    'Кухня': ['Köök', 'Food'],
    'Пироги, рыбный суп, копорский чай. Попробовать всё – 5 евро.': ['Pirukad, kalasupp, Koporje tee. Kõike proovida – 5 eurot.', 'Pies, fish soup, Koporye tea. Taste everything for 5 euros.'],
    'летом': ['suvel', 'in summer'],
    'Травы и чаи': ['Ürdid ja teed', 'Herbs and teas'],
    'Неделя растений: собираем травы и завариваем финно-угорские чаи.': ['Taimede nädal: korjame ürte ja keedame soome-ugri teesid.', 'Plant week: we gather herbs and brew Finno-Ugric teas.'],
    'Чт 14–17, Пт 16–19, Сб и Вс 13–17': ['N 14–17, R 16–19, L ja P 13–17', 'Thu 14–17, Fri 16–19, Sat and Sun 13–17'],
    'История и быт народов Ингрии.': ['Ingerimaa rahvaste ajalugu ja argielu.', 'History and everyday life of the peoples of Ingria.'],
    'О музее': ['Muuseumist', 'About the museum'],
    'в доме и на сайте': ['majas ja veebis', 'in the house and online'],
    'Керамика, шерсть, украшения и текстиль мастеров.': ['Meistrite keraamika, villatööd, ehted ja tekstiil.', 'Ceramics, woollens, jewellery and textiles by local makers.'],
    'В магазин': ['Poodi', 'To the shop'],
    'Что есть в доме': ['Mis majas on', 'What’s in the house'],
    'Вечера народной культуры, языковые встречи, праздники и народная кухня.': ['Rahvakultuuri õhtud, keelekohtumised, pühad ja rahvaköök.', 'Folk culture evenings, language meetings, festivals and folk cuisine.'],
    'Народные ремёсла: вязание иглой, кожа, вышивка – для взрослых и детей.': ['Rahvakäsitöö: nõeltehnika, nahk, tikand – täiskasvanutele ja lastele.', 'Folk crafts: nålbinding, leather, embroidery – for adults and children.'],
    'Экспозиция об истории и быте народов Ингрии.': ['Näitus Ingerimaa rahvaste ajaloost ja argielust.', 'An exhibition on the history and everyday life of the peoples of Ingria.'],
    'Кто мы, чем занимаемся и как дом на Вакзали, 19 стал культурным центром.': ['Kes me oleme, millega tegeleme ja kuidas maja Vaksali 19 sai kultuurikeskuseks.', 'Who we are, what we do and how the house at Vaksali 19 became a cultural centre.'],
    'Что у нас проходит': ['Mis meil toimub', 'What happens here'],
    'Все программы': ['Kõik programmid', 'All programmes'],
    'Праздники': ['Pühad', 'Festivals'],
    'Дни культуры': ['Kultuuripäevad', 'Culture days'],
    'Дни водской, ижорской и ингерманландской культуры: народные праздники, обряды, песни.': ['Vadja, isuri ja ingerisoome kultuuri päevad: rahvapühad, kombed, laulud.', 'Days of Votic, Izhorian and Ingrian Finnish culture: folk festivals, rituals, songs.'],
    'Знакомство с языками': ['Tutvumine keeltega', 'Language tasters'],
    'Ижорский и ингерманландско-финский: история, культура и первые слова. Предварительных знаний не требуется.': ['Isuri ja ingerisoome keel: ajalugu, kultuur ja esimesed sõnad. Eelteadmisi pole vaja.', 'Izhorian and Ingrian Finnish: history, culture and first words. No prior knowledge needed.'],
    'Дни ингерманландских и финно-угорских народных ремёсел – для взрослых и детей.': ['Ingeri ja soome-ugri rahvakäsitöö päevad – täiskasvanutele ja lastele.', 'Ingrian and Finno-Ugric folk craft days – for adults and children.'],
    'Традиционные блюда': ['Traditsioonilised road', 'Traditional dishes'],
    'Попробовать блюда Ингрии и родственных народов – на культурных вечерах.': ['Ingerimaa ja hõimurahvaste roogade maitsmine – kultuuriõhtutel.', 'Taste the dishes of Ingria and kindred peoples – at culture evenings.'],
    'Архив года': ['Aasta arhiiv', 'Archive of the year'],
    'Нарва – финно-угорская культурная столица 2025': ['Narva – soome-ugri kultuuripealinn 2025', 'Narva – Finno-Ugric Capital of Culture 2025'],
    'Весь 2025 год в Нарве шли праздники, выставки, лекции и форумы. Столицей Нарву выдвинул Дом Ингрии. 6 декабря город передал символ столицы – птицу Тсирк – следующей столице, Хэнкоку.': [
      'Kogu 2025. aasta toimusid Narvas pühad, näitused, loengud ja foorumid. Narva kandidatuuri pealinnaks esitas Ingeri Maja. 6. detsembril andis linn pealinna sümboli – linnu Tsirk – edasi järgmisele pealinnale Hancockile.',
      'Throughout 2025 Narva hosted festivals, exhibitions, lectures and forums. It was the House of Ingria that nominated Narva as the capital. On 6 December the city handed the capital’s symbol – the Tsirk bird – to the next capital, Hancock.'],
    'Птица Тсирк – символ культурных столиц': ['Lind Tsirk – kultuuripealinnade sümbol', 'The Tsirk bird – symbol of the capitals of culture'],
    'Праздник Юханнус в Доме Ингрии': ['Juhannus Ingeri Majas', 'Juhannus at the House of Ingria'],
    'Открытый форум, 28.08.2025': ['Avatud foorum, 28.08.2025', 'Open forum, 28.08.2025'],
    'Все товары': ['Kõik tooted', 'All products'],
    'Шерсть': ['Vill', 'Wool'], 'Керамика': ['Keraamika', 'Ceramics'], 'Мерч': ['Meened', 'Merch'],
    'Варежки, связанные иглой': ['Nõeltehnikas labakindad', 'Nålbound mittens'],
    'Чаша «Домовой»': ['Kauss «Majahaldjas»', '“House Spirit” bowl'],
    'Брошь «Лисица»': ['Pross «Rebane»', '“Fox” brooch'],
    'Сумка «Free Ingria», большая': ['Kott «Free Ingria», suur', '“Free Ingria” tote bag, large'],
    'Как добраться': ['Kuidas kohale jõuda', 'How to get here'],
    'На привокзальной площади, рядом с вокзалом и автостанцией Нарвы.': ['Jaamaesisel väljakul, Narva raudtee- ja bussijaama kõrval.', 'On the station square, next to Narva railway and bus station.'],
    'Чт 14–17 · Пт 16–19 · Сб, Вс 13–17': ['N 14–17 · R 16–19 · L, P 13–17', 'Thu 14–17 · Fri 16–19 · Sat, Sun 13–17'],
    'Перед визитом лучше позвонить: время встреч и мастер-классов меняется.': ['Enne külastust on parem helistada: kohtumiste ja töötubade ajad muutuvad.', 'Better call before you come: the times of meetings and workshops change.'],
    'Открыть на карте': ['Ava kaardil', 'Open on the map'],
    'Карта Google загрузится после вашего согласия – она может сохранять свои куки.': ['Google’i kaart laaditakse pärast teie nõusolekut – see võib salvestada oma küpsiseid.', 'The Google map loads after your consent – it may set its own cookies.'],
    'Показать карту': ['Näita kaarti', 'Show the map'],
    'Открыть в Google Картах': ['Ava Google Mapsis', 'Open in Google Maps'],
    'Разделы': ['Rubriigid', 'Sections'],
    'Мы в сетях': ['Sotsiaalmeedias', 'Follow us'],
    '© 2026 MTÜ Ingeri Maja · рег. код 80606857': ['© 2026 MTÜ Ingeri Maja · registrikood 80606857', '© 2026 MTÜ Ingeri Maja · reg. code 80606857'],
    'Условия продажи': ['Müügitingimused', 'Terms of sale'],
    'Доставка и возврат': ['Tarne ja tagastamine', 'Delivery and returns'],
    'Конфиденциальность и куки': ['Privaatsus ja küpsised', 'Privacy and cookies'],
    'Корзина': ['Ostukorv', 'Cart'], 'Меню': ['Menüü', 'Menu'], 'На главную': ['Avalehele', 'To the home page'],
    'Режим: яркий или светлый': ['Režiim: ere või hele', 'Mode: bright or light'],
    'Девушка в водском праздничном костюме': ['Neiu vadja pidurõivas', 'A girl in Votic festive dress'],
    'В корзину': ['Ostukorvi', 'Add to cart'],
    'Партнёры: Нарвский колледж Тартуского университета, Ingeri Maja, Fenno-Ugria, город Нарва, Министерство культуры Эстонии': [
      'Partnerid: Tartu Ülikooli Narva kolledž, Ingeri Maja, Fenno-Ugria, Narva linn, Kultuuriministeerium',
      'Partners: Narva College of the University of Tartu, Ingeri Maja, Fenno-Ugria, City of Narva, Estonian Ministry of Culture'],
  };
  const KEY = 'ingeri-lang', IDX = { et: 0, en: 1 };
  const ATTR = ['aria-label', 'alt', 'title'];
  const skip = el => !el || el.closest('script,style,.ver-switch');
  const apply = (root = document.body) => {
    const lang = (() => { try { return localStorage.getItem(KEY) || 'ru'; } catch (e) { return 'ru'; } })();
    document.documentElement.lang = lang;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (skip(n.parentElement)) continue;
      if (n.__ru === undefined) { const k = n.textContent.replace(/\s+/g, ' ').trim(); if (!T[k]) continue; n.__ru = n.textContent; n.__k = k; }
      const lead = n.__ru.match(/^\s*/)[0], tail = n.__ru.match(/\s*$/)[0];
      n.textContent = lang === 'ru' ? n.__ru : lead + T[n.__k][IDX[lang]] + tail;
    }
    root.querySelectorAll('[aria-label],[alt],[title]').forEach(el => {
      if (skip(el)) return;
      ATTR.forEach(a => {
        const key = 'ru' + a.replace(/-/g, ''), v = el.getAttribute(a); if (v == null) return;
        if (!el.dataset[key]) { if (!T[v.trim()]) return; el.dataset[key] = v.trim(); }
        el.setAttribute(a, lang === 'ru' ? el.dataset[key] : T[el.dataset[key]][IDX[lang]]);
      });
    });
    document.querySelectorAll('.langs a, .m-langs a').forEach(a => a.classList.toggle('on', a.textContent.trim().toLowerCase() === lang));
    window.ingeriAlign && window.ingeriAlign();  // ширина названия поменялась – пересчитать, влезают ли цветы
  };
  window.ingeriLang = apply;
  document.addEventListener('click', e => {
    const a = e.target.closest('.langs a, .m-langs a'); if (!a) return;
    e.preventDefault();
    try { localStorage.setItem(KEY, a.textContent.trim().toLowerCase()); } catch (err) {}
    apply();
  });
  document.addEventListener('click', e => { if (e.target.closest('.mode, .m-mode')) setTimeout(() => apply(), 60); });  // подпись режима меняется скриптом
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply()); else apply();
})();
