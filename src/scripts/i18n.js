/* Chrome-only localisation.
 *
 * English is what the markup contains, so it is what a visitor without
 * JavaScript, a crawler, or anyone whose browser asks for an unsupported
 * language keeps. For ja/es/nl this script replaces the strings the page has
 * tagged with data-i18n, using the table below.
 *
 * Only the tagged chrome is touched: nav labels, the document title, the
 * heading and note of each page-top, the home tiles and the footer. Page
 * bodies and everything in src/data stay in English — those are records and
 * proper nouns, not interface copy.
 *
 * The table lives here rather than in src/data because it is a client asset
 * loaded once and precached by the service worker, not something every page
 * needs inlined. The locale itself is chosen by the inline script in
 * src/layouts/Base.astro, which has to run before first paint.
 *
 * The tagged element carries its own lang attribute rather than the document,
 * because the page around it is still English prose; announcing a whole
 * document as Japanese would be a lie to screen readers and to search engines.
 */
(function () {
  var TABLE = {
    en: {
      'nav.projects': 'Projects',
      'nav.music': 'Music',
      'nav.games': 'Games',
      'nav.books': 'Books',
      'nav.consumption': 'Media Consumption List',
      'nav.about': 'About Me',
      'nav.contact': 'Contact Me',

      'title:/': 'Avinash Saravanan — Computer Scientist, Engineer, & Writer',
      'title:/about/': 'About Me',
      'title:/projects/': 'Projects',
      'title:/music/': 'Music',
      'title:/games/': 'Games',
      'title:/books/': 'Books',
      'title:/consumption/': 'Media Consumption',
      'title:/log/': 'Status Log',
      'title:/contact/': 'Contact',
      'title:/floor-0/': 'Floor 0 — The Blueprint',
      'title:/hidden/': 'Hidden Floor',
      'title:/404.html': 'Not Found',

      'page.about.heading': '<span>Abstract</span>',
      'page.projects.heading': '<span>Projects</span>',
      'page.music.heading': '<span>Music</span>',
      'page.music.note1': "Music that I have composed in Fl Studio and other DAW's.",
      'page.music.note2': 'For browser compatibility, all tracks are in the mp3 format.',
      'page.games.heading': '<span>Games</span>',
      'page.games.note1': 'These are games that I created with the Unity Game engine for a games development course or as personal projects in other engines.',
      'page.games.note2': 'Note: Depending on the game, some games can take a long time to load due to the size of assets.',
      'page.books.heading': '<span>Books</span>',
      'page.consumption.heading': 'Media Consumption List',
      'page.consumption.note1': 'What I have read, watched or played at any particular time in the past that I considered to be of note.',
      'page.consumption.note2': 'If you are looking for my status log, read the <a href="/log/">status log</a>.',
      'page.log.heading': 'Status <span>Log</span>',
      'page.log.note': 'Goals, Achievements, and Changes in Goals',
      'page.contact.heading': 'Avenues for <span>Contact</span>',
      'page.contact.note': 'Also where you can find me.',
      'page.floor0.heading': 'FLOOR<br><span>ZERO</span>',
      'page.floor0.note': 'The blueprint. A directory of every floor in the archive, and notes on how it is built.',
      'page.hidden.heading': 'HIDDEN<br><span>FLOOR</span>',
      'page.hidden.note': "You found all the floors. Welcome to the one that isn't on the map.",
      'page.notFound.heading': 'NOT<br><span>FOUND</span>',
      'page.notFound.note': 'The page you are looking for does not exist or has moved.',

      'home.note': 'This site is a continuously updated documentation of my progress as an individual.',
      'home.tiles.projects.title': 'Projects',
      'home.tiles.projects.note': 'Some Projects I have worked on.',
      'home.tiles.music.title': 'Music',
      'home.tiles.music.note': 'Music and Tracks that I created with a DAW',
      'home.tiles.games.title': 'Games',
      'home.tiles.games.note': 'Games and Prototypes I have developed.',
      'home.tiles.books.title': 'Books',
      'home.tiles.books.note': 'What I have written and published',
      'home.tiles.consumption.title': 'Media Consumption List',
      'home.tiles.consumption.note': "What I'm reading. What I'm watching. What I'm playing",
      'home.tiles.about.title': 'About Me',
      'home.tiles.about.note': 'Who I am. What I do. Modus operandi.',
      'home.tiles.contact.title': 'Contact Me',
      'home.tiles.contact.note': 'Avenues for Contact',

      'footer.index': 'Index',
      'footer.archive': 'Archive',
      'footer.elsewhere': 'Elsewhere',
      'footer.backToTop': 'Back to top',
      'footer.projects': 'Projects',
      'footer.music': 'Music',
      'footer.games': 'Games',
      'footer.books': 'Books',
      'footer.about': 'About',
      'footer.contact': 'Contact'
    },

    ja: {
      'nav.projects': 'プロジェクト',
      'nav.music': '音楽',
      'nav.games': 'ゲーム',
      'nav.books': '書籍',
      'nav.consumption': 'メディア消費',
      'nav.about': '私について',
      'nav.contact': 'お問い合わせ',

      'title:/': 'アヴィナッシュ・サラヴァナン — 計算機科学者・エンジニア・作家',
      'title:/about/': '私について',
      'title:/projects/': 'プロジェクト',
      'title:/music/': '音楽',
      'title:/games/': 'ゲーム',
      'title:/books/': '書籍',
      'title:/consumption/': 'メディア消費',
      'title:/log/': 'ステータスログ',
      'title:/contact/': 'お問い合わせ',
      'title:/floor-0/': 'フロア0 — 設計図',
      'title:/hidden/': '隠しフロア',
      'title:/404.html': 'ページが見つかりません',

      'page.about.heading': '<span>概要</span>',
      'page.projects.heading': '<span>プロジェクト</span>',
      'page.music.heading': '<span>音楽</span>',
      'page.music.note1': 'FL Studio などの DAW で作曲した楽曲です。',
      'page.music.note2': 'ブラウザ互換性のため、すべてのトラックは mp3 形式です。',
      'page.games.heading': '<span>ゲーム</span>',
      'page.games.note1': 'ゲーム開発の授業のために Unity で、あるいは他のエンジンでの個人制作として作ったゲームです。',
      'page.games.note2': '注: ゲームによってはアセットが大きいため、読み込みに時間がかかることがあります。',
      'page.books.heading': '<span>書籍</span>',
      'page.consumption.heading': 'メディア消費リスト',
      'page.consumption.note1': '過去に読んだ・観た・遊んだもので、記録に残す価値があると判断したものです。',
      'page.consumption.note2': 'ステータスログをお探しの場合は<a href="/log/">ステータスログ</a>をご覧ください。',
      'page.log.heading': 'ステータス<span>ログ</span>',
      'page.log.note': '目標、達成事項、そして目標の変化',
      'page.contact.heading': '連絡<span>手段</span>',
      'page.contact.note': 'ここでも私を見つけられます。',
      'page.floor0.heading': 'フロア<br><span>ゼロ</span>',
      'page.floor0.note': '設計図。アーカイブ内の全フロアの一覧と、その作りについての覚書。',
      'page.hidden.heading': '隠し<br><span>フロア</span>',
      'page.hidden.note': 'すべてのフロアを見つけましたね。地図に載っていないフロアへようこそ。',
      'page.notFound.heading': 'ページが<br><span>見つかりません</span>',
      'page.notFound.note': 'お探しのページは存在しないか、移動しました。',

      'home.note': 'このサイトは、一個人としての歩みを継続的に記録したものです。',
      'home.tiles.projects.title': 'プロジェクト',
      'home.tiles.projects.note': 'これまでに手がけたプロジェクトの一部。',
      'home.tiles.music.title': '音楽',
      'home.tiles.music.note': 'DAW で制作した曲とトラック',
      'home.tiles.games.title': 'ゲーム',
      'home.tiles.games.note': '開発したゲームとプロトタイプ。',
      'home.tiles.books.title': '書籍',
      'home.tiles.books.note': '執筆・出版したもの',
      'home.tiles.consumption.title': 'メディア消費リスト',
      'home.tiles.consumption.note': '読んでいるもの。観ているもの。遊んでいるもの',
      'home.tiles.about.title': '私について',
      'home.tiles.about.note': '私が誰で、何をし、どう生きているか。',
      'home.tiles.contact.title': 'お問い合わせ',
      'home.tiles.contact.note': '連絡手段',

      'footer.index': '目次',
      'footer.archive': 'アーカイブ',
      'footer.elsewhere': '外部リンク',
      'footer.backToTop': 'トップへ戻る',
      'footer.projects': 'プロジェクト',
      'footer.music': '音楽',
      'footer.games': 'ゲーム',
      'footer.books': '書籍',
      'footer.about': '私について',
      'footer.contact': 'お問い合わせ'
    },

    es: {
      'nav.projects': 'Proyectos',
      'nav.music': 'Música',
      'nav.games': 'Juegos',
      'nav.books': 'Libros',
      'nav.consumption': 'Consumo de medios',
      'nav.about': 'Sobre mí',
      'nav.contact': 'Contacto',

      'title:/': 'Avinash Saravanan — Informático, ingeniero y escritor',
      'title:/about/': 'Sobre mí',
      'title:/projects/': 'Proyectos',
      'title:/music/': 'Música',
      'title:/games/': 'Juegos',
      'title:/books/': 'Libros',
      'title:/consumption/': 'Consumo de medios',
      'title:/log/': 'Registro de estado',
      'title:/contact/': 'Contacto',
      'title:/floor-0/': 'Planta 0 — El plano',
      'title:/hidden/': 'Planta oculta',
      'title:/404.html': 'Página no encontrada',

      'page.about.heading': '<span>Resumen</span>',
      'page.projects.heading': '<span>Proyectos</span>',
      'page.music.heading': '<span>Música</span>',
      'page.music.note1': 'Música que he compuesto en FL Studio y otros DAW.',
      'page.music.note2': 'Por compatibilidad con el navegador, todas las pistas están en formato mp3.',
      'page.games.heading': '<span>Juegos</span>',
      'page.games.note1': 'Juegos que creé con el motor Unity para un curso de desarrollo de videojuegos, o como proyectos personales en otros motores.',
      'page.games.note2': 'Nota: según el juego, algunos pueden tardar mucho en cargar por el tamaño de los recursos.',
      'page.books.heading': '<span>Libros</span>',
      'page.consumption.heading': 'Lista de consumo de medios',
      'page.consumption.note1': 'Lo que he leído, visto o jugado en algún momento y que consideré digno de mención.',
      'page.consumption.note2': 'Si buscas mi registro de estado, lee el <a href="/log/">registro de estado</a>.',
      'page.log.heading': 'Registro de <span>estado</span>',
      'page.log.note': 'Objetivos, logros y cambios de objetivos',
      'page.contact.heading': 'Vías de <span>contacto</span>',
      'page.contact.note': 'Aquí también puedes encontrarme.',
      'page.floor0.heading': 'PLANTA<br><span>CERO</span>',
      'page.floor0.note': 'El plano. Un directorio de cada planta del archivo y notas sobre cómo está construido.',
      'page.hidden.heading': 'PLANTA<br><span>OCULTA</span>',
      'page.hidden.note': 'Encontraste todas las plantas. Bienvenido a la que no está en el mapa.',
      'page.notFound.heading': 'NO<br><span>ENCONTRADA</span>',
      'page.notFound.note': 'La página que buscas no existe o se ha movido.',

      'home.note': 'Este sitio es una documentación en continua actualización de mi progreso como individuo.',
      'home.tiles.projects.title': 'Proyectos',
      'home.tiles.projects.note': 'Algunos proyectos en los que he trabajado.',
      'home.tiles.music.title': 'Música',
      'home.tiles.music.note': 'Música y pistas que creé con un DAW',
      'home.tiles.games.title': 'Juegos',
      'home.tiles.games.note': 'Juegos y prototipos que he desarrollado.',
      'home.tiles.books.title': 'Libros',
      'home.tiles.books.note': 'Lo que he escrito y publicado',
      'home.tiles.consumption.title': 'Consumo de medios',
      'home.tiles.consumption.note': 'Lo que estoy leyendo. Lo que estoy viendo. Lo que estoy jugando',
      'home.tiles.about.title': 'Sobre mí',
      'home.tiles.about.note': 'Quién soy. Qué hago. Modus operandi.',
      'home.tiles.contact.title': 'Contacto',
      'home.tiles.contact.note': 'Vías de contacto',

      'footer.index': 'Índice',
      'footer.archive': 'Archivo',
      'footer.elsewhere': 'En otros sitios',
      'footer.backToTop': 'Volver arriba',
      'footer.projects': 'Proyectos',
      'footer.music': 'Música',
      'footer.games': 'Juegos',
      'footer.books': 'Libros',
      'footer.about': 'Sobre mí',
      'footer.contact': 'Contacto'
    },

    nl: {
      'nav.projects': 'Projecten',
      'nav.music': 'Muziek',
      'nav.games': 'Games',
      'nav.books': 'Boeken',
      'nav.consumption': 'Mediagebruik',
      'nav.about': 'Over mij',
      'nav.contact': 'Contact',

      'title:/': 'Avinash Saravanan — Computerwetenschapper, ingenieur en schrijver',
      'title:/about/': 'Over mij',
      'title:/projects/': 'Projecten',
      'title:/music/': 'Muziek',
      'title:/games/': 'Games',
      'title:/books/': 'Boeken',
      'title:/consumption/': 'Mediagebruik',
      'title:/log/': 'Statuslog',
      'title:/contact/': 'Contact',
      'title:/floor-0/': 'Verdieping 0 — De blauwdruk',
      'title:/hidden/': 'Verborgen verdieping',
      'title:/404.html': 'Pagina niet gevonden',

      'page.about.heading': '<span>Samenvatting</span>',
      'page.projects.heading': '<span>Projecten</span>',
      'page.music.heading': '<span>Muziek</span>',
      'page.music.note1': "Muziek die ik heb gecomponeerd in FL Studio en andere DAW's.",
      'page.music.note2': 'Voor browsercompatibiliteit zijn alle nummers in mp3-formaat.',
      'page.games.heading': '<span>Games</span>',
      'page.games.note1': 'Games die ik heb gemaakt met de Unity-engine voor een cursus gameontwikkeling, of als persoonlijke projecten in andere engines.',
      'page.games.note2': 'Let op: afhankelijk van de game kan het laden lang duren door de grootte van de bestanden.',
      'page.books.heading': '<span>Boeken</span>',
      'page.consumption.heading': 'Mediagebruik',
      'page.consumption.note1': 'Wat ik heb gelezen, bekeken of gespeeld en de moeite van het vermelden waard vond.',
      'page.consumption.note2': 'Zoek je mijn statuslog, lees dan de <a href="/log/">statuslog</a>.',
      'page.log.heading': 'Status<span>log</span>',
      'page.log.note': 'Doelen, prestaties en veranderingen in doelen',
      'page.contact.heading': '<span>Contact</span> opnemen',
      'page.contact.note': 'Ook waar je mij kunt vinden.',
      'page.floor0.heading': 'VERDIEPING<br><span>NUL</span>',
      'page.floor0.note': 'De blauwdruk. Een overzicht van elke verdieping in het archief, met notities over hoe het is gebouwd.',
      'page.hidden.heading': 'VERBORGEN<br><span>VERDIEPING</span>',
      'page.hidden.note': 'Je hebt alle verdiepingen gevonden. Welkom op de verdieping die niet op de kaart staat.',
      'page.notFound.heading': 'NIET<br><span>GEVONDEN</span>',
      'page.notFound.note': 'De pagina die je zoekt bestaat niet of is verplaatst.',

      'home.note': 'Deze site is een voortdurend bijgewerkte documentatie van mijn voortgang als individu.',
      'home.tiles.projects.title': 'Projecten',
      'home.tiles.projects.note': 'Enkele projecten waaraan ik heb gewerkt.',
      'home.tiles.music.title': 'Muziek',
      'home.tiles.music.note': 'Muziek en nummers die ik met een DAW heb gemaakt',
      'home.tiles.games.title': 'Games',
      'home.tiles.games.note': 'Games en prototypes die ik heb ontwikkeld.',
      'home.tiles.books.title': 'Boeken',
      'home.tiles.books.note': 'Wat ik heb geschreven en gepubliceerd',
      'home.tiles.consumption.title': 'Mediagebruik',
      'home.tiles.consumption.note': 'Wat ik lees. Wat ik kijk. Wat ik speel',
      'home.tiles.about.title': 'Over mij',
      'home.tiles.about.note': 'Wie ik ben. Wat ik doe. Modus operandi.',
      'home.tiles.contact.title': 'Contact',
      'home.tiles.contact.note': 'Manieren van contact',

      'footer.index': 'Index',
      'footer.archive': 'Archief',
      'footer.elsewhere': 'Elders',
      'footer.backToTop': 'Terug naar boven',
      'footer.projects': 'Projecten',
      'footer.music': 'Muziek',
      'footer.games': 'Games',
      'footer.books': 'Boeken',
      'footer.about': 'Over mij',
      'footer.contact': 'Contact'
    }
  };

  var root = document.documentElement;

  function finish() {
    root.classList.remove('i18n-pending');
  }

  // English needs no swap: it is what the markup already says.
  if ((root.getAttribute('data-locale') || 'en') === 'en') {
    finish();
    return;
  }

  var locale = root.getAttribute('data-locale');
  var strings = TABLE[locale] || TABLE.en;
  var english = TABLE.en;

  function lookup(key) {
    if (!key) return null;
    if (typeof strings[key] === 'string') return strings[key];
    // A key missing from a translation falls back to English rather than
    // leaving a stale string from whatever this page rendered.
    if (typeof english[key] === 'string') return english[key];
    return null;
  }

  var nodes = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    var value = lookup(node.getAttribute('data-i18n'));
    if (value === null) continue;
    // data-i18n-markup marks a string that carries an inline element the
    // layout styles (<span> in the page headings, <a> in the consumption
    // note). Those are authored here, not visitor input.
    if (node.hasAttribute('data-i18n-markup')) node.innerHTML = value;
    else node.textContent = value;
    node.setAttribute('lang', locale);
  }

  // The title rule mirrors pageTitle() in src/lib/site.ts: the home page stands
  // alone, every other page is suffixed with the wordmark. The path comes from
  // the build rather than location, because 404.html is served at whatever URL
  // was missing.
  var path = root.getAttribute('data-i18n-path') || '/';
  var title = lookup('title:' + path);
  if (title === null) title = lookup('title:/');
  if (title !== null) document.title = path === '/' ? title : title + ' | asarav';

  finish();
})();
