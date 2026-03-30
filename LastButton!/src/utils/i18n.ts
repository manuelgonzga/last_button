export type Language = 'en' | 'es' | 'de' | 'fr' | 'zh';

export const LANGUAGE_NAMES: Record<Language, string> = {
    en: 'English',
    es: 'Español',
    de: 'Deutsch',
    fr: 'Français',
    zh: '中文',
};

export type TranslationKeys = {
    // Tabs
    tab_shop: string;
    tab_game: string;
    tab_options: string;

    // TopBar
    topbar_presses: string;
    topbar_rank: string;
    topbar_coins: string;

    // OptionsScreen
    settings_title: string;
    settings_profile: string;
    settings_username: string;
    settings_username_placeholder: string;
    settings_username_not_set: string;
    settings_statistics: string;
    settings_coins: string;
    settings_best: string;
    settings_about: string;
    settings_version: string;
    settings_developer: string;
    settings_legal: string;
    settings_terms: string;
    settings_privacy: string;
    settings_support: string;
    settings_rate: string;
    settings_contact: string;
    settings_data: string;
    settings_reset: string;
    settings_language: string;
    settings_appearance: string;
    settings_dark_mode: string;
    settings_discover_apps: string;
    settings_discover_apps_desc: string;
    settings_notifications: string;
    settings_notif_on: string;
    settings_notif_off: string;

    // Alerts – Options
    alert_invalid_username_title: string;
    alert_invalid_username_msg: string;
    alert_username_taken_title: string;
    alert_username_taken_msg: string;
    alert_error: string;
    alert_save_failed: string;
    alert_reset_title: string;
    alert_reset_msg: string;
    alert_cancel: string;
    alert_reset_confirm: string;
    alert_done: string;
    alert_reset_done_msg: string;
    alert_reset_failed_msg: string;

    // Terms Modal
    terms_title: string;
    terms_s1_title: string;
    terms_s1_text: string;
    terms_s2_title: string;
    terms_s2_text: string;
    terms_s3_title: string;
    terms_s3_text: string;
    terms_s4_title: string;
    terms_s4_text: string;
    terms_s5_title: string;
    terms_s5_text: string;

    // Privacy Modal
    privacy_title: string;
    privacy_s1_title: string;
    privacy_s1_text: string;
    privacy_s2_title: string;
    privacy_s2_text: string;
    privacy_s3_title: string;
    privacy_s3_text: string;
    privacy_s4_title: string;
    privacy_s4_text: string;

    // ShopScreen
    shop_title: string;
    shop_max: string;
    shop_max_level: string;
    shop_purchase: string;
    shop_insufficient_coins: string;
    shop_max_level_reached: string;
    shop_lvl: string;
    shop_more_needed: string;
    alert_max_level_title: string;
    alert_max_level_msg: string;
    alert_confirm_purchase_title: string;
    alert_confirm_purchase_msg: string;
    alert_buy: string;
    alert_success_title: string;
    alert_success_msg: string;
    alert_insufficient_funds_title: string;
    alert_insufficient_funds_msg: string;

    // GameScreen
    game_presses: string;
    game_best: string;
    game_daily_rewards: string;
    game_rank1: string;
    game_top10: string;
    game_top25: string;
    game_top40: string;
    game_top60: string;
    game_top80: string;
    game_top100: string;
    game_leaderboard: string;
    game_search_placeholder: string;
    game_today: string;
    game_all_time: string;
    game_searching: string;
    game_no_players: string;
    alert_cooldown_title: string;
    alert_cooldown_msg: string;
    alert_watch_ad_title: string;
    alert_watch_ad_msg: string;
    alert_claim: string;
    alert_ad_loading_title: string;
    alert_ad_loading_msg: string;
    alert_ad_unavailable_title: string;
    alert_ad_unavailable_msg: string;
    alert_error_msg: string;
    alert_no_presses_title: string;
    alert_no_presses_msg: string;

    // Tutorial
    tut_step: string;
    tut_of: string;
    tut1_heading: string;
    tut1_body: string;
    tut1_label: string;
    tut2_heading: string;
    tut2_body: string;
    tut3_heading: string;
    tut3_body: string;
    tut3_small: string;
    tut4_heading: string;
    tut4_body: string;
    tut4_rank1: string;
    tut4_top10: string;
    tut4_top100: string;
    tut5_heading: string;
    tut5_body: string;
    tut5_item_shield: string;
    tut5_item_freeze: string;
    tut5_item_life: string;
    tut5_item_upgrade: string;
    tut5_cta: string;
    tut_tap: string;

    // Shop item names & descriptions
    item_category_per_game: string;
    item_category_upgrade: string;
    item_extra_life_name: string;
    item_extra_life_desc: string;
    item_shield_name: string;
    item_shield_desc: string;
    item_gamble_name: string;
    item_gamble_desc: string;
    item_dare_name: string;
    item_dare_desc: string;
    item_freeze_percentage_name: string;
    item_freeze_percentage_desc: string;
    item_safety_retention_name: string;
    item_safety_retention_desc: string;
    item_double_press_name: string;
    item_double_press_desc: string;
    item_luck_start_name: string;
    item_luck_start_desc: string;
};

const en: TranslationKeys = {
    // Tabs
    tab_shop: 'SHOP',
    tab_game: 'GAME',
    tab_options: 'OPTIONS',

    // TopBar
    topbar_presses: 'PRESSES',
    topbar_rank: 'RANK',
    topbar_coins: 'COINS',

    // OptionsScreen
    settings_title: 'SETTINGS',
    settings_profile: 'PROFILE',
    settings_username: 'USERNAME',
    settings_username_placeholder: 'Enter username',
    settings_username_not_set: 'Not set',
    settings_statistics: 'STATISTICS',
    settings_coins: 'COINS',
    settings_best: 'BEST',
    settings_about: 'ABOUT',
    settings_version: 'VERSION',
    settings_developer: 'DEVELOPER',
    settings_legal: 'LEGAL',
    settings_terms: 'Terms of Use',
    settings_privacy: 'Privacy Policy',
    settings_support: 'SUPPORT',
    settings_rate: 'RATE THIS APP',
    settings_contact: 'CONTACT US',
    settings_data: 'DATA',
    settings_reset: 'RESET ALL DATA',
    settings_language: 'LANGUAGE',
    settings_appearance: 'APPEARANCE',
    settings_dark_mode: 'DARK MODE',
    settings_discover_apps: 'GLERIA STUDIO',
    settings_discover_apps_desc: 'Discover our other apps and projects.',
    settings_notifications: 'NOTIFICATIONS',
    settings_notif_on: 'ON',
    settings_notif_off: 'OFF',

    // Alerts – Options
    alert_invalid_username_title: 'INVALID USERNAME',
    alert_invalid_username_msg: 'That username contains inappropriate language. Please choose a different one.',
    alert_username_taken_title: 'USERNAME TAKEN',
    alert_username_taken_msg: 'That username is already in use. Please choose a different one.',
    alert_error: 'ERROR',
    alert_save_failed: 'Failed to save username.',
    alert_reset_title: 'RESET ALL DATA',
    alert_reset_msg: 'This will erase your progress, coins, inventory, and upgrades. This action cannot be undone.',
    alert_cancel: 'CANCEL',
    alert_reset_confirm: 'RESET',
    alert_done: 'DONE',
    alert_reset_done_msg: 'All data has been reset.',
    alert_reset_failed_msg: 'Failed to reset your data. Please try again.',

    // Terms
    terms_title: 'TERMS OF USE',
    terms_s1_title: '1. Acceptance of Terms',
    terms_s1_text: 'By downloading or using "Last Button" (developed by Gleria Studio), you agree to these Terms of Use. If you do not agree, please do not use the application. Last updated: March 2026.',
    terms_s2_title: '2. No Account Required',
    terms_s2_text: '"Last Button" does not require registration, email address, or password. You play anonymously — your progress is linked to an anonymous identifier on your device. No personal identifying information is collected or required.',
    terms_s3_title: '3. Game Rules and Permitted Use',
    terms_s3_text: '"Last Button" is a competitive daily press-accumulation game.\n• Fair play is required. Using bots, autoclickers, scripts, or any exploit to manipulate scores is strictly prohibited.\n• We reserve the right to remove any score or session showing fraudulent activity.\n• The app may display advertising (including rewarded video ads via Google AdMob). Ad interaction is voluntary.',
    terms_s4_title: '4. Responsibilities and Limitations',
    terms_s4_text: '• The app is provided "as is" without warranty of any kind.\n• In-game coins have no real monetary value and cannot be redeemed, transferred, or exchanged outside the game.\n• We are not liable for data loss resulting from device changes, uninstallation, or connectivity issues.\n• We use Sentry for crash diagnostics and TelemetryDeck for anonymous usage analytics. No personally identifiable data is transmitted through these services.',
    terms_s5_title: '5. Modifications',
    terms_s5_text: 'Gleria Studio reserves the right to update these Terms at any time. Continued use of the application after changes are published constitutes your acceptance of the revised Terms.',

    // Privacy
    privacy_title: 'PRIVACY POLICY',
    privacy_s1_title: '1. What Data Do We Collect?',
    privacy_s1_text: 'Last Button does not collect personal information such as your name, email, or phone number. We store only:\n• A randomly generated anonymous ID linked to your device session.\n• Your chosen public username (e.g. Player_A3K9X2).\n• Game data: daily score, coin balance, inventory, and personal best.\n• Anonymous crash reports (via Sentry) to identify and fix app errors.\n• Anonymous usage signals — e.g. app opens, purchases, ad views (via TelemetryDeck) — with no link to personal identity.',
    privacy_s2_title: '2. How Is This Data Used?',
    privacy_s2_text: 'Data is used exclusively for:\n• Displaying your score and username on the Leaderboard.\n• Saving your progress, upgrades, and coins in the cloud (Supabase).\n• Diagnosing crashes and technical errors (Sentry).\n• Understanding general usage patterns to improve the game (TelemetryDeck).\n• Serving relevant ads through Google AdMob.',
    privacy_s3_title: '3. Third-Party Services',
    privacy_s3_text: 'We use the following third-party services, each governed by their own privacy policies:\n• Supabase — cloud data storage.\n• Google AdMob — advertising. May collect device identifiers for ad personalization.\n• Sentry — anonymous crash and error reporting.\n• TelemetryDeck — anonymous usage analytics. No personal data is ever transmitted.',
    privacy_s4_title: '4. Data Retention & Deletion',
    privacy_s4_text: 'Your game data is retained as long as your anonymous session remains active on your device. To delete your data, go to Settings → "Reset All Data". Uninstalling the app removes your local session; cloud data associated with your anonymous ID may be deleted upon request by contacting us at contactomglezg@gmail.com.',

    // Shop
    shop_title: 'COLLECTION',
    shop_max: 'MAX',
    shop_max_level: 'MAX LEVEL',
    shop_purchase: 'PURCHASE',
    shop_insufficient_coins: 'INSUFFICIENT COINS',
    shop_max_level_reached: 'MAX LEVEL REACHED',
    shop_lvl: 'Lvl',
    shop_more_needed: 'C more needed',
    alert_max_level_title: 'MAX LEVEL',
    alert_max_level_msg: 'You have reached the maximum level for {name}.',
    alert_confirm_purchase_title: 'CONFIRM PURCHASE',
    alert_confirm_purchase_msg: 'Do you want to buy {name} for {price} C?',
    alert_buy: 'BUY',
    alert_success_title: 'SUCCESS',
    alert_success_msg: 'You purchased {name}.',
    alert_insufficient_funds_title: 'INSUFFICIENT FUNDS',
    alert_insufficient_funds_msg: 'You need {amount} more coins for this item.',

    // Game
    game_presses: 'PRESSES',
    game_best: 'BEST',
    game_daily_rewards: 'DAILY REWARDS',
    game_rank1: 'RANK 1',
    game_top10: 'TOP 10%',
    game_top25: 'TOP 25%',
    game_top40: 'TOP 40%',
    game_top60: 'TOP 60%',
    game_top80: 'TOP 80%',
    game_top100: 'TOP 100%',
    game_leaderboard: 'LEADERBOARD',
    game_search_placeholder: 'Search player...',
    game_today: 'TODAY',
    game_all_time: 'ALL TIME',
    game_searching: 'Searching globally...',
    game_no_players: 'No players found.',
    alert_cooldown_title: 'COOLDOWN ACTIVE',
    alert_cooldown_msg: 'You must wait {minutes} more minute(s) before watching another ad for a life.',
    alert_watch_ad_title: 'WATCH AD',
    alert_watch_ad_msg: 'Simulating watching an ad...\n\nYou earned 1 Life!',
    alert_claim: 'CLAIM',
    alert_ad_loading_title: 'AD LOADING',
    alert_ad_loading_msg: 'Ad is loading, please try again in a few seconds.',
    alert_ad_unavailable_title: 'AD UNAVAILABLE',
    alert_ad_unavailable_msg: 'Could not show ad. Please try again later.',
    alert_error_msg: 'Something went wrong. Please try again.',
    alert_no_presses_title: 'NO PRESSES YET',
    alert_no_presses_msg: 'You need at least 1 press to earn daily rewards. Press the button before time runs out or you will get nothing!',

    tut_step: 'STEP',
    tut_of: 'OF',
    tut1_heading: 'YOUR SCORE',
    tut1_body: 'Each press you survive adds to your daily score. At the end of the day, that number is all that matters — the higher, the better.',
    tut1_label: 'PRESSES TODAY',
    tut2_heading: 'THE BUTTON',
    tut2_body: 'One button. One question: is this the press that ends it all? Each tap pushes your luck further — and the button has no mercy.',
    tut3_heading: 'SAFETY',
    tut3_body: 'Every press chips away at your safety. Once it drops low enough, an explosion becomes inevitable. Know when to stop — or pay the price.',
    tut3_small: 'Explode and your combo resets to zero.\nWalk away in time and your score is locked in.',
    tut4_heading: 'DAILY RANKING',
    tut4_body: 'Every day your score is ranked against all other players. At midnight the leaderboard resets and coins are distributed.',
    tut4_rank1: 'RANK 1',
    tut4_top10: 'TOP 10%',
    tut4_top100: 'TOP 100%',
    tut5_heading: 'GEAR UP',
    tut5_body: 'Coins buy survival. Visit the shop and equip yourself before the next session:',
    tut5_item_shield: 'Shields — absorb one explosion',
    tut5_item_freeze: 'Freezes — lock safety for one press',
    tut5_item_life: 'Lives — revive after exploding',
    tut5_item_upgrade: 'Upgrades — improve your odds permanently',
    tut5_cta: 'START PLAYING',
    tut_tap: 'TAP TO CONTINUE',

    item_category_per_game: 'PER GAME',
    item_category_upgrade: 'UPGRADE',
    item_extra_life_name: 'EXTRA LIFE',
    item_extra_life_desc: '+1 Life per Game. If you explode, you can use a life to keep your score and reset safety to 100%.',
    item_shield_name: 'SHIELD',
    item_shield_desc: 'Passive upgrade. Each level adds a 10% chance to automatically block an explosion. No score or safety lost.',
    item_gamble_name: 'CARD DRAW',
    item_gamble_desc: 'Per Game. Draw a random card and gamble your safety: +10%, +20%, +30%, +50% safety — or -10%, or instant explosion. High risk, high reward.',
    item_dare_name: 'DARE',
    item_dare_desc: 'Per Game. Stop the bar to set a safety %, stop the multiplier to set a reward (×1–6). Accept the deal and press once: if you survive, your count jumps by the multiplier.',
    item_freeze_percentage_name: 'ICE BLOCK',
    item_freeze_percentage_desc: '+1 Ice Block per Game. Guarantees that your next press is 100% safe and your safety percentage will not drop.',
    item_safety_retention_name: 'SAFETY RETENTION',
    item_safety_retention_desc: 'Permanent Upgrade. Adds a small chance that your safety % does NOT decrease when you press.',
    item_double_press_name: 'CRITICAL HIT',
    item_double_press_desc: 'Permanent Upgrade. Adds a small chance that a single press counts as TWO presses.',
    item_luck_start_name: 'LUCK START',
    item_luck_start_desc: 'Permanent Upgrade. Increases your starting safety probability above 100%, giving a safer start.',
};

const es: TranslationKeys = {
    tab_shop: 'TIENDA',
    tab_game: 'JUEGO',
    tab_options: 'OPCIONES',

    topbar_presses: 'PRESSES',
    topbar_rank: 'RANGO',
    topbar_coins: 'MONEDAS',

    settings_title: 'AJUSTES',
    settings_profile: 'PERFIL',
    settings_username: 'USUARIO',
    settings_username_placeholder: 'Introduce usuario',
    settings_username_not_set: 'No definido',
    settings_statistics: 'ESTADÍSTICAS',
    settings_coins: 'MONEDAS',
    settings_best: 'MEJOR',
    settings_about: 'ACERCA DE',
    settings_version: 'VERSIÓN',
    settings_developer: 'DESARROLLADOR',
    settings_legal: 'LEGAL',
    settings_terms: 'Términos de Uso',
    settings_privacy: 'Política de Privacidad',
    settings_support: 'SOPORTE',
    settings_rate: 'VALORAR LA APP',
    settings_contact: 'CONTACTAR',
    settings_data: 'DATOS',
    settings_reset: 'BORRAR TODO',
    settings_language: 'IDIOMA',
    settings_appearance: 'APARIENCIA',
    settings_dark_mode: 'MODO OSCURO',
    settings_discover_apps: 'GLERIA STUDIO',
    settings_discover_apps_desc: 'Descubre nuestras otras apps y proyectos.',
    settings_notifications: 'NOTIFICACIONES',
    settings_notif_on: 'ON',
    settings_notif_off: 'OFF',

    alert_invalid_username_title: 'USUARIO INVÁLIDO',
    alert_invalid_username_msg: 'Ese nombre contiene lenguaje inapropiado. Elige uno diferente.',
    alert_username_taken_title: 'USUARIO OCUPADO',
    alert_username_taken_msg: 'Ese nombre ya está en uso. Elige uno diferente.',
    alert_error: 'ERROR',
    alert_save_failed: 'No se pudo guardar el usuario.',
    alert_reset_title: 'BORRAR TODO',
    alert_reset_msg: 'Esto borrará tu progreso, monedas, inventario y mejoras. Esta acción no se puede deshacer.',
    alert_cancel: 'CANCELAR',
    alert_reset_confirm: 'BORRAR',
    alert_done: 'HECHO',
    alert_reset_done_msg: 'Todos los datos han sido eliminados.',
    alert_reset_failed_msg: 'No se pudieron eliminar los datos. Inténtalo de nuevo.',

    terms_title: 'TÉRMINOS DE USO',
    terms_s1_title: '1. Aceptación de los Términos',
    terms_s1_text: 'Al descargar o usar "Last Button" (desarrollado por Gleria Studio), aceptas estos Términos de Uso. Si no estás de acuerdo, no uses la aplicación. Última actualización: marzo 2026.',
    terms_s2_title: '2. Sin Cuenta Requerida',
    terms_s2_text: '"Last Button" no requiere registro, correo ni contraseña. Juegas de forma anónima — tu progreso se vincula a un identificador anónimo en tu dispositivo. No se recopila información personal identificable.',
    terms_s3_title: '3. Reglas del Juego y Uso Permitido',
    terms_s3_text: '"Last Button" es un juego competitivo de acumulación diaria de pulsos.\n• Se exige juego limpio. El uso de bots, autoclickers, scripts o cualquier exploit para manipular puntuaciones está estrictamente prohibido.\n• Nos reservamos el derecho de eliminar cualquier puntuación con actividad fraudulenta.\n• La app puede mostrar publicidad (incluyendo anuncios de vídeo recompensados mediante Google AdMob). La interacción con anuncios es voluntaria.',
    terms_s4_title: '4. Responsabilidades y Limitaciones',
    terms_s4_text: '• La app se proporciona "tal cual" sin garantía de ningún tipo.\n• Las monedas del juego no tienen valor monetario real y no pueden canjearse ni transferirse fuera del juego.\n• No somos responsables de pérdidas de datos por cambio de dispositivo, desinstalación o fallos de conexión.\n• Usamos Sentry para diagnóstico de errores y TelemetryDeck para analíticas anónimas de uso. Ningún dato personal es transmitido por estos servicios.',
    terms_s5_title: '5. Modificaciones',
    terms_s5_text: 'Gleria Studio se reserva el derecho de actualizar estos Términos en cualquier momento. El uso continuado de la aplicación tras la publicación de cambios implica la aceptación de los nuevos Términos.',

    privacy_title: 'POLÍTICA DE PRIVACIDAD',
    privacy_s1_title: '1. ¿Qué Datos Recopilamos?',
    privacy_s1_text: 'Last Button no recopila información personal como nombre, correo o teléfono. Solo almacenamos:\n• Un identificador anónimo generado aleatoriamente vinculado a tu sesión.\n• Tu nombre de usuario público elegido (ej. Player_A3K9X2).\n• Datos de juego: puntuación diaria, monedas, inventario y mejor marca.\n• Informes de errores anónimos (mediante Sentry) para identificar y corregir fallos.\n• Señales anónimas de uso — p. ej. aperturas, compras, visualizaciones de anuncios (mediante TelemetryDeck) — sin vinculación a ninguna identidad personal.',
    privacy_s2_title: '2. ¿Cómo Se Usan Estos Datos?',
    privacy_s2_text: 'Los datos se usan exclusivamente para:\n• Mostrar tu puntuación y usuario en la Clasificación.\n• Guardar tu progreso, mejoras y monedas en la nube (Supabase).\n• Diagnosticar errores y fallos técnicos (Sentry).\n• Entender patrones de uso generales para mejorar el juego (TelemetryDeck).\n• Mostrar anuncios relevantes mediante Google AdMob.',
    privacy_s3_title: '3. Servicios de Terceros',
    privacy_s3_text: 'Utilizamos los siguientes servicios de terceros, cada uno con su propia política de privacidad:\n• Supabase — almacenamiento de datos en la nube.\n• Google AdMob — publicidad. Puede recopilar identificadores del dispositivo para personalización de anuncios.\n• Sentry — informes anónimos de errores y fallos.\n• TelemetryDeck — analíticas anónimas de uso. Nunca se transmiten datos personales.',
    privacy_s4_title: '4. Retención y Eliminación de Datos',
    privacy_s4_text: 'Tus datos se conservan mientras tu sesión anónima esté activa en el dispositivo. Para eliminarlos, ve a Ajustes → "Borrar todo". Desinstalar la app elimina tu sesión local. Los datos en la nube asociados a tu ID anónimo pueden eliminarse previa solicitud contactando con nosotros en contactomglezg@gmail.com.',

    shop_title: 'COLECCIÓN',
    shop_max: 'MÁX',
    shop_max_level: 'NIV. MÁX',
    shop_purchase: 'COMPRAR',
    shop_insufficient_coins: 'MONEDAS INSUFICIENTES',
    shop_max_level_reached: 'NIVEL MÁXIMO ALCANZADO',
    shop_lvl: 'Niv',
    shop_more_needed: 'monedas más necesarias',
    alert_max_level_title: 'NIVEL MÁXIMO',
    alert_max_level_msg: 'Has alcanzado el nivel máximo de {name}.',
    alert_confirm_purchase_title: 'CONFIRMAR COMPRA',
    alert_confirm_purchase_msg: '¿Quieres comprar {name} por {price} monedas?',
    alert_buy: 'COMPRAR',
    alert_success_title: 'ÉXITO',
    alert_success_msg: 'Has comprado {name}.',
    alert_insufficient_funds_title: 'FONDOS INSUFICIENTES',
    alert_insufficient_funds_msg: 'Necesitas {amount} monedas más para este objeto.',

    game_presses: 'PRESSES',
    game_best: 'MEJOR',
    game_daily_rewards: 'RECOMPENSAS DIARIAS',
    game_rank1: 'RANGO 1',
    game_top10: 'TOP 10%',
    game_top25: 'TOP 25%',
    game_top40: 'TOP 40%',
    game_top60: 'TOP 60%',
    game_top80: 'TOP 80%',
    game_top100: 'TOP 100%',
    game_leaderboard: 'CLASIFICACIÓN',
    game_search_placeholder: 'Buscar jugador...',
    game_today: 'HOY',
    game_all_time: 'HISTÓRICO',
    game_searching: 'Buscando globalmente...',
    game_no_players: 'No se encontraron jugadores.',
    alert_cooldown_title: 'ESPERA ACTIVA',
    alert_cooldown_msg: 'Debes esperar {minutes} minuto(s) más antes de ver otro anuncio por una vida.',
    alert_watch_ad_title: 'VER ANUNCIO',
    alert_watch_ad_msg: 'Simulando ver un anuncio...\n\n¡Has ganado 1 Vida!',
    alert_claim: 'RECLAMAR',
    alert_ad_loading_title: 'CARGANDO ANUNCIO',
    alert_ad_loading_msg: 'El anuncio se está cargando, inténtalo en unos segundos.',
    alert_ad_unavailable_title: 'ANUNCIO NO DISPONIBLE',
    alert_ad_unavailable_msg: 'No se pudo mostrar el anuncio. Inténtalo más tarde.',
    alert_error_msg: 'Algo salió mal. Inténtalo de nuevo.',
    alert_no_presses_title: 'SIN PRESSES AÚN',
    alert_no_presses_msg: 'Necesitas al menos 1 press para ganar recompensas diarias. ¡Pulsa el botón antes de que acabe el tiempo o no recibirás nada!',

    tut_step: 'PASO',
    tut_of: 'DE',
    tut1_heading: 'TU PUNTUACIÓN',
    tut1_body: 'Cada press que sobrevives suma a tu puntuación del día. Al final, ese número es lo único que importa — cuanto más alto, mejor.',
    tut1_label: 'PRESSES HOY',
    tut2_heading: 'EL BOTÓN',
    tut2_body: 'Un botón. Una pregunta: ¿es este el press que lo acaba todo? Cada toque lleva tu suerte al límite — y el botón no tiene piedad.',
    tut3_heading: 'SEGURIDAD',
    tut3_body: 'Cada press reduce tu seguridad. Cuando baja demasiado, la explosión es inevitable. Sabe cuándo parar — o paga las consecuencias.',
    tut3_small: 'Explota y tu combo vuelve a cero.\nPara a tiempo y tu puntuación queda guardada.',
    tut4_heading: 'RANKING DIARIO',
    tut4_body: 'Tu puntuación se compara con la de todos los jugadores cada día. A medianoche el marcador se reinicia y se reparten las monedas.',
    tut4_rank1: 'PUESTO 1',
    tut4_top10: 'TOP 10%',
    tut4_top100: 'TOP 100%',
    tut5_heading: 'EQUÍPATE',
    tut5_body: 'Las monedas compran supervivencia. Visita la tienda y prepárate antes de la siguiente sesión:',
    tut5_item_shield: 'Escudos — absorben una explosión',
    tut5_item_freeze: 'Congelaciones — bloquean la seguridad un press',
    tut5_item_life: 'Vidas — revive tras explotar',
    tut5_item_upgrade: 'Mejoras — aumenta tus probabilidades de forma permanente',
    tut5_cta: 'EMPEZAR',
    tut_tap: 'TOCA PARA CONTINUAR',

    item_category_per_game: 'POR PARTIDA',
    item_category_upgrade: 'MEJORA',
    item_extra_life_name: 'VIDA EXTRA',
    item_extra_life_desc: '+1 Vida por partida. Si explota el botón, puedes usar una vida para mantener tu puntuación y reiniciar la seguridad al 100%.',
    item_shield_name: 'ESCUDO',
    item_shield_desc: 'Mejora pasiva. Cada nivel añade un 10% de probabilidad de bloquear automáticamente una explosión. Sin perder puntuación ni seguridad.',
    item_gamble_name: 'CARTA ALEATORIA',
    item_gamble_desc: 'Por partida. Saca una carta y arriesga tu seguridad: +10%, +20%, +30%, +50% — o -10%, o explosión instantánea. Alto riesgo, alta recompensa.',
    item_dare_name: 'APUESTA',
    item_dare_desc: 'Por partida. Para la barra para fijar un % de seguridad y el multiplicador para fijar la recompensa (×1–6). Acepta el trato y pulsa una vez: si sobrevives, tu contador sube por el multiplicador.',
    item_freeze_percentage_name: 'BLOQUE DE HIELO',
    item_freeze_percentage_desc: '+1 Bloque de hielo por partida. Garantiza que tu siguiente pulsación sea 100% segura y el porcentaje de seguridad no baja.',
    item_safety_retention_name: 'RETENCIÓN DE SEGURIDAD',
    item_safety_retention_desc: 'Mejora permanente. Añade una pequeña probabilidad de que tu seguridad NO baje al pulsar.',
    item_double_press_name: 'GOLPE CRÍTICO',
    item_double_press_desc: 'Mejora permanente. Añade una pequeña probabilidad de que un solo pulso cuente como DOS pulsaciones.',
    item_luck_start_name: 'INICIO SUERTE',
    item_luck_start_desc: 'Mejora permanente. Aumenta tu probabilidad de seguridad inicial por encima del 100%, dando un comienzo más seguro.',
};

const de: TranslationKeys = {
    tab_shop: 'SHOP',
    tab_game: 'SPIEL',
    tab_options: 'OPTIONEN',

    topbar_presses: 'PRESSES',
    topbar_rank: 'RANG',
    topbar_coins: 'MÜNZEN',

    settings_title: 'EINSTELLUNGEN',
    settings_profile: 'PROFIL',
    settings_username: 'BENUTZERNAME',
    settings_username_placeholder: 'Benutzername eingeben',
    settings_username_not_set: 'Nicht gesetzt',
    settings_statistics: 'STATISTIKEN',
    settings_coins: 'MÜNZEN',
    settings_best: 'BESTE',
    settings_about: 'ÜBER',
    settings_version: 'VERSION',
    settings_developer: 'ENTWICKLER',
    settings_legal: 'RECHTLICHES',
    settings_terms: 'Nutzungsbedingungen',
    settings_privacy: 'Datenschutz',
    settings_support: 'SUPPORT',
    settings_rate: 'APP BEWERTEN',
    settings_contact: 'KONTAKT',
    settings_data: 'DATEN',
    settings_reset: 'ALLE DATEN LÖSCHEN',
    settings_language: 'SPRACHE',
    settings_appearance: 'DARSTELLUNG',
    settings_dark_mode: 'DUNKELMODUS',
    settings_discover_apps: 'GLERIA STUDIO',
    settings_discover_apps_desc: 'Entdecke unsere anderen Apps und Projekte.',
    settings_notifications: 'BENACHRICHTIGUNGEN',
    settings_notif_on: 'AN',
    settings_notif_off: 'AUS',

    alert_invalid_username_title: 'UNGÜLTIGER NAME',
    alert_invalid_username_msg: 'Dieser Name enthält unangemessene Sprache. Bitte wähle einen anderen.',
    alert_username_taken_title: 'NAME VERGEBEN',
    alert_username_taken_msg: 'Dieser Name wird bereits verwendet. Bitte wähle einen anderen.',
    alert_error: 'FEHLER',
    alert_save_failed: 'Benutzername konnte nicht gespeichert werden.',
    alert_reset_title: 'ALLE DATEN LÖSCHEN',
    alert_reset_msg: 'Dies löscht deinen Fortschritt, Münzen, Inventar und Upgrades. Diese Aktion kann nicht rückgängig gemacht werden.',
    alert_cancel: 'ABBRECHEN',
    alert_reset_confirm: 'LÖSCHEN',
    alert_done: 'FERTIG',
    alert_reset_done_msg: 'Alle Daten wurden zurückgesetzt.',
    alert_reset_failed_msg: 'Daten konnten nicht zurückgesetzt werden. Bitte versuche es erneut.',

    terms_title: 'NUTZUNGSBEDINGUNGEN',
    terms_s1_title: '1. Annahme der Bedingungen',
    terms_s1_text: 'Mit dem Herunterladen oder der Nutzung von "Last Button" (entwickelt von Gleria Studio) stimmst du diesen Nutzungsbedingungen zu. Falls nicht, verwende die App nicht. Stand: März 2026.',
    terms_s2_title: '2. Kein Konto erforderlich',
    terms_s2_text: '"Last Button" erfordert keine Registrierung, E-Mail oder Passwort. Du spielst anonym – dein Fortschritt ist mit einer anonymen Kennung auf deinem Gerät verknüpft. Es werden keine personenbezogenen Daten erhoben.',
    terms_s3_title: '3. Spielregeln und erlaubte Nutzung',
    terms_s3_text: '"Last Button" ist ein kompetitives tägliches Drück-Sammelspiel.\n• Faires Spielen ist Pflicht. Bots, Auto-Clicker, Skripte oder Exploits zur Manipulation von Punktzahlen sind streng verboten.\n• Wir behalten uns das Recht vor, betrügerische Ergebnisse zu entfernen.\n• Die App kann Werbung anzeigen (einschließlich belohnter Videoanzeigen via Google AdMob). Die Interaktion ist freiwillig.',
    terms_s4_title: '4. Verantwortlichkeiten und Einschränkungen',
    terms_s4_text: '• Die App wird "wie besehen" ohne jegliche Garantie bereitgestellt.\n• Spielmünzen haben keinen realen Geldwert und können nicht außerhalb des Spiels eingelöst werden.\n• Wir haften nicht für Datenverlust durch Gerätewechsel, Deinstallation oder Verbindungsfehler.\n• Wir nutzen Sentry für Fehlerdiagnose und TelemetryDeck für anonyme Nutzungsanalysen. Keine personenbezogenen Daten werden übertragen.',
    terms_s5_title: '5. Änderungen',
    terms_s5_text: 'Gleria Studio behält sich das Recht vor, diese Bedingungen jederzeit zu aktualisieren. Die fortgesetzte Nutzung nach Veröffentlichung von Änderungen gilt als Zustimmung.',

    privacy_title: 'DATENSCHUTZERKLÄRUNG',
    privacy_s1_title: '1. Welche Daten erheben wir?',
    privacy_s1_text: 'Last Button erhebt keine persönlichen Daten wie Name, E-Mail oder Telefonnummer. Wir speichern nur:\n• Eine zufällig generierte anonyme Kennung für deine Sitzung.\n• Deinen gewählten öffentlichen Benutzernamen (z.B. Player_A3K9X2).\n• Spieldaten: Tagespunktzahl, Münzen, Inventar und Bestleistung.\n• Anonyme Fehlerberichte (via Sentry) zur Fehlerbehebung.\n• Anonyme Nutzungssignale — z.B. App-Starts, Käufe, Werbeanzeigen (via TelemetryDeck) — ohne Bezug zur persönlichen Identität.',
    privacy_s2_title: '2. Wozu verwenden wir diese Daten?',
    privacy_s2_text: 'Die Daten werden ausschließlich verwendet für:\n• Anzeige deiner Punktzahl im Leaderboard.\n• Speicherung deines Fortschritts in der Cloud (Supabase).\n• Fehlerdiagnose (Sentry).\n• Verbesserung des Spiels durch allgemeine Nutzungsanalysen (TelemetryDeck).\n• Anzeige relevanter Werbung via Google AdMob.',
    privacy_s3_title: '3. Drittanbieter-Dienste',
    privacy_s3_text: 'Wir nutzen folgende Drittanbieter, die jeweils eigene Datenschutzrichtlinien haben:\n• Supabase — Cloud-Datenspeicherung.\n• Google AdMob — Werbung. Kann Gerätekennungen für personalisierte Anzeigen erfassen.\n• Sentry — anonyme Absturz- und Fehlerberichte.\n• TelemetryDeck — anonyme Nutzungsanalysen. Es werden niemals persönliche Daten übertragen.',
    privacy_s4_title: '4. Datenspeicherung & Löschung',
    privacy_s4_text: 'Deine Daten werden gespeichert, solange deine anonyme Sitzung auf deinem Gerät aktiv ist. Zum Löschen gehe zu Einstellungen → "Alle Daten zurücksetzen". Cloud-Daten können auf Anfrage unter contactomglezg@gmail.com gelöscht werden.',

    shop_title: 'SAMMLUNG',
    shop_max: 'MAX',
    shop_max_level: 'MAX STUFE',
    shop_purchase: 'KAUFEN',
    shop_insufficient_coins: 'MÜNZEN REICHEN NICHT',
    shop_max_level_reached: 'MAXIMALE STUFE ERREICHT',
    shop_lvl: 'Stufe',
    shop_more_needed: 'Münzen fehlen noch',
    alert_max_level_title: 'MAX STUFE',
    alert_max_level_msg: 'Du hast die maximale Stufe für {name} erreicht.',
    alert_confirm_purchase_title: 'KAUF BESTÄTIGEN',
    alert_confirm_purchase_msg: 'Möchtest du {name} für {price} Münzen kaufen?',
    alert_buy: 'KAUFEN',
    alert_success_title: 'ERFOLG',
    alert_success_msg: 'Du hast {name} gekauft.',
    alert_insufficient_funds_title: 'KEINE MÜNZEN',
    alert_insufficient_funds_msg: 'Du benötigst noch {amount} Münzen für diesen Artikel.',

    game_presses: 'PRESSES',
    game_best: 'BESTE',
    game_daily_rewards: 'TÄGLICHE BELOHNUNGEN',
    game_rank1: 'RANG 1',
    game_top10: 'TOP 10%',
    game_top25: 'TOP 25%',
    game_top40: 'TOP 40%',
    game_top60: 'TOP 60%',
    game_top80: 'TOP 80%',
    game_top100: 'TOP 100%',
    game_leaderboard: 'BESTENLISTE',
    game_search_placeholder: 'Spieler suchen...',
    game_today: 'HEUTE',
    game_all_time: 'GESAMT',
    game_searching: 'Suche global...',
    game_no_players: 'Keine Spieler gefunden.',
    alert_cooldown_title: 'ABKLINGZEIT AKTIV',
    alert_cooldown_msg: 'Du musst noch {minutes} Minute(n) warten, bevor du ein weiteres Werbevideo für ein Leben schaust.',
    alert_watch_ad_title: 'WERBUNG ANSEHEN',
    alert_watch_ad_msg: 'Werbung wird simuliert...\n\nDu hast 1 Leben verdient!',
    alert_claim: 'EINLÖSEN',
    alert_ad_loading_title: 'WERBUNG LÄDT',
    alert_ad_loading_msg: 'Werbung wird geladen, bitte versuche es in einigen Sekunden erneut.',
    alert_ad_unavailable_title: 'WERBUNG NICHT VERFÜGBAR',
    alert_ad_unavailable_msg: 'Werbung konnte nicht angezeigt werden. Bitte versuche es später erneut.',
    alert_error_msg: 'Etwas ist schiefgelaufen. Bitte versuche es erneut.',
    alert_no_presses_title: 'NOCH KEINE PRESSES',
    alert_no_presses_msg: 'Du brauchst mindestens 1 Press, um tägliche Belohnungen zu erhalten. Drücke den Knopf bevor die Zeit abläuft, sonst bekommst du nichts!',

    tut_step: 'SCHRITT',
    tut_of: 'VON',
    tut1_heading: 'DEIN SCORE',
    tut1_body: 'Jeder überlebte Druck zählt zu deinem Tagesscore. Am Ende des Tages ist diese Zahl alles, was zählt — je höher, desto besser.',
    tut1_label: 'DRÜCKE HEUTE',
    tut2_heading: 'DER KNOPF',
    tut2_body: 'Ein Knopf. Eine Frage: Ist das der Druck, der alles beendet? Jedes Tippen treibt dein Glück weiter — und der Knopf kennt keine Gnade.',
    tut3_heading: 'SICHERHEIT',
    tut3_body: 'Jeder Druck verringert deine Sicherheit. Wenn sie zu niedrig sinkt, ist eine Explosion unvermeidlich. Wisse, wann du aufhören musst — oder zahle den Preis.',
    tut3_small: 'Explodierst du, wird dein Combo auf null zurückgesetzt.\nHörst du rechtzeitig auf, wird dein Score gesichert.',
    tut4_heading: 'TAGESRANKING',
    tut4_body: 'Dein Score wird täglich mit allen anderen Spielern verglichen. Um Mitternacht wird die Rangliste zurückgesetzt und Münzen verteilt.',
    tut4_rank1: 'PLATZ 1',
    tut4_top10: 'TOP 10%',
    tut4_top100: 'TOP 100%',
    tut5_heading: 'AUSRÜSTEN',
    tut5_body: 'Münzen kaufen Überleben. Besuche den Shop und rüste dich vor der nächsten Session aus:',
    tut5_item_shield: 'Schilde — absorbieren eine Explosion',
    tut5_item_freeze: 'Einfrierungen — sperren Sicherheit für einen Druck',
    tut5_item_life: 'Leben — nach Explosion wiederbeleben',
    tut5_item_upgrade: 'Upgrades — verbessere deine Chancen dauerhaft',
    tut5_cta: 'SPIELEN',
    tut_tap: 'TIPPEN UM FORTZUFAHREN',

    item_category_per_game: 'PRO SPIEL',
    item_category_upgrade: 'UPGRADE',
    item_extra_life_name: 'EXTRALEBEN',
    item_extra_life_desc: '+1 Leben pro Spiel. Wenn du explodierst, kannst du ein Leben verwenden, um deinen Score zu behalten und die Sicherheit auf 100% zurückzusetzen.',
    item_shield_name: 'SCHILD',
    item_shield_desc: 'Passives Upgrade. Jede Stufe fügt eine 10% Chance hinzu, eine Explosion automatisch zu blockieren. Kein Score- oder Sicherheitsverlust.',
    item_gamble_name: 'KARTENZUG',
    item_gamble_desc: 'Pro Spiel. Ziehe eine Karte und riskiere deine Sicherheit: +10%, +20%, +30%, +50% — oder -10% oder Sofortexplosion. Hohes Risiko, hohe Belohnung.',
    item_dare_name: 'WETTE',
    item_dare_desc: 'Pro Spiel. Stoppe den Balken für einen Sicherheits-% und den Multiplikator für die Belohnung (×1–6). Nimm den Deal an und drücke einmal: überlebst du, springt dein Zähler um den Multiplikator.',
    item_freeze_percentage_name: 'EISBLOCK',
    item_freeze_percentage_desc: '+1 Eisblock pro Spiel. Garantiert, dass dein nächster Druck 100% sicher ist und dein Sicherheitsprozentsatz nicht sinkt.',
    item_safety_retention_name: 'SICHERHEITSERHALT',
    item_safety_retention_desc: 'Dauerhaftes Upgrade. Fügt eine kleine Chance hinzu, dass deine Sicherheit beim Drücken NICHT sinkt.',
    item_double_press_name: 'KRITISCHER TREFFER',
    item_double_press_desc: 'Dauerhaftes Upgrade. Fügt eine kleine Chance hinzu, dass ein Druck als ZWEI Drücke zählt.',
    item_luck_start_name: 'GLÜCKSSTART',
    item_luck_start_desc: 'Dauerhaftes Upgrade. Erhöht deine anfängliche Sicherheitswahrscheinlichkeit über 100% hinaus für einen sichereren Start.',
};

const fr: TranslationKeys = {
    tab_shop: 'BOUTIQUE',
    tab_game: 'JEU',
    tab_options: 'OPTIONS',

    topbar_presses: 'PRESSES',
    topbar_rank: 'RANG',
    topbar_coins: 'PIÈCES',

    settings_title: 'PARAMÈTRES',
    settings_profile: 'PROFIL',
    settings_username: 'PSEUDO',
    settings_username_placeholder: 'Entrer un pseudo',
    settings_username_not_set: 'Non défini',
    settings_statistics: 'STATISTIQUES',
    settings_coins: 'PIÈCES',
    settings_best: 'MEILLEUR',
    settings_about: 'À PROPOS',
    settings_version: 'VERSION',
    settings_developer: 'DÉVELOPPEUR',
    settings_legal: 'LÉGAL',
    settings_terms: "Conditions d'utilisation",
    settings_privacy: 'Politique de confidentialité',
    settings_support: 'SUPPORT',
    settings_rate: "NOTER L'APP",
    settings_contact: 'NOUS CONTACTER',
    settings_data: 'DONNÉES',
    settings_reset: 'RÉINITIALISER',
    settings_language: 'LANGUE',
    settings_appearance: 'APPARENCE',
    settings_dark_mode: 'MODE SOMBRE',
    settings_discover_apps: 'GLERIA STUDIO',
    settings_discover_apps_desc: 'Découvrez nos autres apps et projets.',
    settings_notifications: 'NOTIFICATIONS',
    settings_notif_on: 'OUI',
    settings_notif_off: 'NON',

    alert_invalid_username_title: 'PSEUDO INVALIDE',
    alert_invalid_username_msg: 'Ce pseudo contient un langage inapproprié. Veuillez en choisir un autre.',
    alert_username_taken_title: 'PSEUDO PRIS',
    alert_username_taken_msg: 'Ce pseudo est déjà utilisé. Veuillez en choisir un autre.',
    alert_error: 'ERREUR',
    alert_save_failed: 'Impossible de sauvegarder le pseudo.',
    alert_reset_title: 'RÉINITIALISER',
    alert_reset_msg: 'Ceci effacera votre progression, pièces, inventaire et améliorations. Cette action est irréversible.',
    alert_cancel: 'ANNULER',
    alert_reset_confirm: 'RÉINITIALISER',
    alert_done: 'FAIT',
    alert_reset_done_msg: 'Toutes les données ont été réinitialisées.',
    alert_reset_failed_msg: 'Échec de la réinitialisation. Veuillez réessayer.',

    terms_title: "CONDITIONS D'UTILISATION",
    terms_s1_title: "1. Acceptation des conditions",
    terms_s1_text: 'En téléchargeant ou utilisant "Last Button" (développé par Gleria Studio), vous acceptez ces Conditions. Si vous n\'êtes pas d\'accord, n\'utilisez pas l\'application. Dernière mise à jour : mars 2026.',
    terms_s2_title: '2. Aucun compte requis',
    terms_s2_text: '"Last Button" ne nécessite ni inscription, ni e-mail, ni mot de passe. Vous jouez anonymement — votre progression est liée à un identifiant anonyme sur votre appareil.',
    terms_s3_title: '3. Règles du jeu et utilisation autorisée',
    terms_s3_text: '"Last Button" est un jeu compétitif d\'accumulation quotidienne de pressions.\n• Le fair-play est obligatoire. L\'utilisation de bots, autocliqueurs, scripts ou exploits est strictement interdite.\n• Nous nous réservons le droit de supprimer les scores frauduleux.\n• L\'application peut afficher des publicités (dont des vidéos récompensées via Google AdMob). L\'interaction est facultative.',
    terms_s4_title: '4. Responsabilités et limitations',
    terms_s4_text: '• L\'application est fournie "telle quelle" sans garantie.\n• Les pièces du jeu n\'ont aucune valeur monétaire réelle.\n• Nous ne sommes pas responsables des pertes de données dues à un changement d\'appareil ou une désinstallation.\n• Nous utilisons Sentry pour le diagnostic d\'erreurs et TelemetryDeck pour des analyses anonymes. Aucune donnée personnelle n\'est transmise.',
    terms_s5_title: '5. Modifications',
    terms_s5_text: 'Gleria Studio se réserve le droit de mettre à jour ces Conditions à tout moment. La poursuite de l\'utilisation vaut acceptation des modifications.',

    privacy_title: 'POLITIQUE DE CONFIDENTIALITÉ',
    privacy_s1_title: '1. Quelles données collectons-nous ?',
    privacy_s1_text: 'Last Button ne collecte aucune information personnelle. Nous stockons uniquement :\n• Un identifiant anonyme généré aléatoirement pour votre session.\n• Votre pseudo public choisi (ex. Player_A3K9X2).\n• Données de jeu : score quotidien, pièces, inventaire et meilleur score.\n• Rapports d\'erreurs anonymes (via Sentry).\n• Signaux d\'utilisation anonymes — ouvertures, achats, vues d\'annonces (via TelemetryDeck) — sans lien avec votre identité.',
    privacy_s2_title: '2. Comment utilisons-nous ces données ?',
    privacy_s2_text: 'Les données sont utilisées exclusivement pour :\n• Afficher votre score sur le Classement.\n• Sauvegarder votre progression dans le cloud (Supabase).\n• Diagnostiquer les erreurs (Sentry).\n• Améliorer le jeu via des analyses générales (TelemetryDeck).\n• Afficher des publicités pertinentes via Google AdMob.',
    privacy_s3_title: '3. Services tiers',
    privacy_s3_text: 'Nous utilisons les services tiers suivants, chacun régi par sa propre politique :\n• Supabase — stockage cloud.\n• Google AdMob — publicité. Peut collecter des identifiants d\'appareil.\n• Sentry — rapports anonymes d\'erreurs.\n• TelemetryDeck — analyses anonymes. Aucune donnée personnelle n\'est transmise.',
    privacy_s4_title: '4. Conservation et suppression des données',
    privacy_s4_text: 'Vos données sont conservées tant que votre session anonyme est active. Pour les supprimer, allez dans Paramètres → "Réinitialiser". Les données cloud peuvent être supprimées sur demande à contactomglezg@gmail.com.',

    shop_title: 'COLLECTION',
    shop_max: 'MAX',
    shop_max_level: 'NIV. MAX',
    shop_purchase: 'ACHETER',
    shop_insufficient_coins: 'PIÈCES INSUFFISANTES',
    shop_max_level_reached: 'NIVEAU MAX ATTEINT',
    shop_lvl: 'Niv',
    shop_more_needed: 'pièces manquantes',
    alert_max_level_title: 'NIVEAU MAX',
    alert_max_level_msg: 'Vous avez atteint le niveau maximum de {name}.',
    alert_confirm_purchase_title: "CONFIRMER L'ACHAT",
    alert_confirm_purchase_msg: 'Voulez-vous acheter {name} pour {price} pièces ?',
    alert_buy: 'ACHETER',
    alert_success_title: 'SUCCÈS',
    alert_success_msg: 'Vous avez acheté {name}.',
    alert_insufficient_funds_title: 'FONDS INSUFFISANTS',
    alert_insufficient_funds_msg: 'Il vous faut {amount} pièces de plus pour cet objet.',

    game_presses: 'PRESSES',
    game_best: 'MEILLEUR',
    game_daily_rewards: 'GAINS DU JOUR',
    game_rank1: 'RANG 1',
    game_top10: 'TOP 10%',
    game_top25: 'TOP 25%',
    game_top40: 'TOP 40%',
    game_top60: 'TOP 60%',
    game_top80: 'TOP 80%',
    game_top100: 'TOP 100%',
    game_leaderboard: 'CLASSEMENT',
    game_search_placeholder: 'Rechercher un joueur...',
    game_today: "AUJOURD'HUI",
    game_all_time: 'HISTORIQUE',
    game_searching: 'Recherche globale...',
    game_no_players: 'Aucun joueur trouvé.',
    alert_cooldown_title: 'DÉLAI ACTIF',
    alert_cooldown_msg: 'Vous devez attendre encore {minutes} minute(s) avant de regarder une autre publicité.',
    alert_watch_ad_title: 'REGARDER UNE PUB',
    alert_watch_ad_msg: 'Simulation de visionnage...\n\nVous avez gagné 1 Vie !',
    alert_claim: 'RÉCLAMER',
    alert_ad_loading_title: 'PUB EN CHARGEMENT',
    alert_ad_loading_msg: 'La publicité se charge, veuillez réessayer dans quelques secondes.',
    alert_ad_unavailable_title: 'PUB INDISPONIBLE',
    alert_ad_unavailable_msg: 'Impossible d\'afficher la publicité. Veuillez réessayer plus tard.',
    alert_error_msg: 'Une erreur s\'est produite. Veuillez réessayer.',
    alert_no_presses_title: 'AUCUNE PRESSE',
    alert_no_presses_msg: 'Il faut au moins 1 presse pour gagner des récompenses. Appuyez avant la fin du temps sinon vous ne recevrez rien !',

    tut_step: 'ÉTAPE',
    tut_of: 'SUR',
    tut1_heading: 'VOTRE SCORE',
    tut1_body: 'Chaque presse survivante s\'ajoute à votre score quotidien. À la fin de la journée, ce chiffre est tout ce qui compte — plus il est élevé, mieux c\'est.',
    tut1_label: 'PRESSES AUJOURD\'HUI',
    tut2_heading: 'LE BOUTON',
    tut2_body: 'Un bouton. Une question : est-ce la presse qui met fin à tout ? Chaque pression pousse votre chance plus loin — et le bouton est sans pitié.',
    tut3_heading: 'SÉCURITÉ',
    tut3_body: 'Chaque pression réduit votre sécurité. Quand elle devient trop basse, l\'explosion est inévitable. Sachez quand vous arrêter — ou payez le prix.',
    tut3_small: 'Explosez et votre combo repart à zéro.\nArrêtez à temps et votre score est verrouillé.',
    tut4_heading: 'CLASSEMENT QUOTIDIEN',
    tut4_body: 'Votre score est classé contre tous les autres joueurs chaque jour. À minuit le classement se réinitialise et les pièces sont distribuées.',
    tut4_rank1: 'RANG 1',
    tut4_top10: 'TOP 10%',
    tut4_top100: 'TOP 100%',
    tut5_heading: 'S\'ÉQUIPER',
    tut5_body: 'Les pièces achètent la survie. Visitez la boutique et équipez-vous avant la prochaine session :',
    tut5_item_shield: 'Boucliers — absorbent une explosion',
    tut5_item_freeze: 'Gels — bloquent la sécurité pour une presse',
    tut5_item_life: 'Vies — revivre après une explosion',
    tut5_item_upgrade: 'Améliorations — boostez vos chances définitivement',
    tut5_cta: 'COMMENCER',
    tut_tap: 'APPUYEZ POUR CONTINUER',

    item_category_per_game: 'PAR PARTIE',
    item_category_upgrade: 'AMÉLIORATION',
    item_extra_life_name: 'VIE SUPPLÉMENTAIRE',
    item_extra_life_desc: '+1 Vie par partie. Si vous explosez, vous pouvez utiliser une vie pour conserver votre score et réinitialiser la sécurité à 100%.',
    item_shield_name: 'BOUCLIER',
    item_shield_desc: 'Amélioration passive. Chaque niveau ajoute 10% de chance de bloquer automatiquement une explosion. Aucune perte de score ou de sécurité.',
    item_gamble_name: 'TIRAGE DE CARTE',
    item_gamble_desc: 'Par partie. Tirez une carte et risquez votre sécurité : +10%, +20%, +30%, +50% — ou -10%, ou explosion instantanée. Risque élevé, récompense élevée.',
    item_dare_name: 'DÉFI',
    item_dare_desc: 'Par partie. Arrêtez la barre pour fixer un % de sécurité et le multiplicateur pour la récompense (×1–6). Acceptez le défi et appuyez une fois : si vous survivez, votre compteur bondit du multiplicateur.',
    item_freeze_percentage_name: 'BLOC DE GLACE',
    item_freeze_percentage_desc: '+1 Bloc de glace par partie. Garantit que votre prochain appui est sûr à 100% et que votre pourcentage de sécurité ne baisse pas.',
    item_safety_retention_name: 'RÉTENTION DE SÉCURITÉ',
    item_safety_retention_desc: 'Amélioration permanente. Ajoute une petite chance que votre sécurité NE diminue PAS lors d\'un appui.',
    item_double_press_name: 'COUP CRITIQUE',
    item_double_press_desc: 'Amélioration permanente. Ajoute une petite chance qu\'un seul appui compte comme DEUX appuis.',
    item_luck_start_name: 'DÉPART CHANCEUX',
    item_luck_start_desc: 'Amélioration permanente. Augmente votre probabilité de sécurité de départ au-dessus de 100%, offrant un départ plus sûr.',
};

const zh: TranslationKeys = {
    tab_shop: '商店',
    tab_game: '游戏',
    tab_options: '设置',

    topbar_presses: 'PRESSES',
    topbar_rank: '排名',
    topbar_coins: '金币',

    settings_title: '设置',
    settings_profile: '个人资料',
    settings_username: '用户名',
    settings_username_placeholder: '输入用户名',
    settings_username_not_set: '未设置',
    settings_statistics: '统计',
    settings_coins: '金币',
    settings_best: '最佳',
    settings_about: '关于',
    settings_version: '版本',
    settings_developer: '开发者',
    settings_legal: '法律',
    settings_terms: '使用条款',
    settings_privacy: '隐私政策',
    settings_support: '支持',
    settings_rate: '为应用评分',
    settings_contact: '联系我们',
    settings_data: '数据',
    settings_reset: '重置所有数据',
    settings_language: '语言',
    settings_appearance: '外观',
    settings_dark_mode: '深色模式',
    settings_discover_apps: 'GLERIA STUDIO',
    settings_discover_apps_desc: '探索我们的其他应用和项目。',
    settings_notifications: '通知',
    settings_notif_on: '开',
    settings_notif_off: '关',

    alert_invalid_username_title: '用户名无效',
    alert_invalid_username_msg: '该用户名包含不当语言，请选择其他名称。',
    alert_username_taken_title: '用户名已被使用',
    alert_username_taken_msg: '该用户名已被占用，请选择其他名称。',
    alert_error: '错误',
    alert_save_failed: '无法保存用户名。',
    alert_reset_title: '重置所有数据',
    alert_reset_msg: '这将清除您的进度、金币、道具和升级。此操作无法撤销。',
    alert_cancel: '取消',
    alert_reset_confirm: '重置',
    alert_done: '完成',
    alert_reset_done_msg: '所有数据已重置。',
    alert_reset_failed_msg: '重置数据失败，请重试。',

    terms_title: '使用条款',
    terms_s1_title: '1. 接受条款',
    terms_s1_text: '下载或使用"Last Button"（由 Gleria Studio 开发）即表示您同意这些条款。如不同意，请勿使用本应用。最后更新：2026年3月。',
    terms_s2_title: '2. 无需账户',
    terms_s2_text: '"Last Button"不需要注册、电子邮件或密码。您以匿名方式游戏——进度与设备上的匿名标识符关联。不收集任何个人身份信息。',
    terms_s3_title: '3. 游戏规则和允许的使用',
    terms_s3_text: '"Last Button"是一款每日竞技按压积分游戏。\n• 必须公平竞技。严禁使用机器人、自动点击器、脚本或任何作弊手段。\n• 我们保留删除涉嫌欺诈分数的权利。\n• 应用可能显示广告（包括通过 Google AdMob 的激励视频广告）。互动为自愿。',
    terms_s4_title: '4. 责任和限制',
    terms_s4_text: '• 应用按"原样"提供，不提供任何保证。\n• 游戏内金币没有真实货币价值，不能在游戏外兑换或转让。\n• 因更换设备、卸载或连接失败导致的数据丢失，我们不承担责任。\n• 我们使用 Sentry 进行崩溃诊断，使用 TelemetryDeck 进行匿名使用分析。不传输任何个人数据。',
    terms_s5_title: '5. 修改',
    terms_s5_text: 'Gleria Studio 保留随时更新这些条款的权利。发布变更后继续使用即视为接受新条款。',

    privacy_title: '隐私政策',
    privacy_s1_title: '1. 我们收集哪些数据？',
    privacy_s1_text: 'Last Button 不收集姓名、电子邮件或电话号码等个人信息。我们仅存储：\n• 与您会话关联的随机匿名标识符。\n• 您选择的公开用户名（例如 Player_A3K9X2）。\n• 游戏数据：每日分数、金币、道具和个人最佳。\n• 匿名崩溃报告（通过 Sentry）用于修复错误。\n• 匿名使用信号——如应用启动、购买、广告观看（通过 TelemetryDeck）——与个人身份无关。',
    privacy_s2_title: '2. 我们如何使用这些数据？',
    privacy_s2_text: '数据仅用于：\n• 在排行榜上显示您的分数。\n• 将进度保存到云端（Supabase）。\n• 诊断错误（Sentry）。\n• 通过一般使用分析改进游戏（TelemetryDeck）。\n• 通过 Google AdMob 显示相关广告。',
    privacy_s3_title: '3. 第三方服务',
    privacy_s3_text: '我们使用以下第三方服务，各自有其隐私政策：\n• Supabase — 云端数据存储。\n• Google AdMob — 广告。可能收集设备标识符用于个性化广告。\n• Sentry — 匿名崩溃和错误报告。\n• TelemetryDeck — 匿名使用分析。从不传输个人数据。',
    privacy_s4_title: '4. 数据保留和删除',
    privacy_s4_text: '您的数据在设备上的匿名会话处于活动状态时保留。如需删除，请前往设置 → "重置所有数据"。如需删除云端数据，请联系 contactomglezg@gmail.com。',

    shop_title: '收藏',
    shop_max: '最大',
    shop_max_level: '最高等级',
    shop_purchase: '购买',
    shop_insufficient_coins: '金币不足',
    shop_max_level_reached: '已达最高等级',
    shop_lvl: '等级',
    shop_more_needed: '金币不足',
    alert_max_level_title: '最高等级',
    alert_max_level_msg: '您已达到 {name} 的最高等级。',
    alert_confirm_purchase_title: '确认购买',
    alert_confirm_purchase_msg: '您要花费 {price} 金币购买 {name} 吗？',
    alert_buy: '购买',
    alert_success_title: '成功',
    alert_success_msg: '您已购买 {name}。',
    alert_insufficient_funds_title: '金币不足',
    alert_insufficient_funds_msg: '购买此物品还需要 {amount} 金币。',

    game_presses: 'PRESSES',
    game_best: '最佳',
    game_daily_rewards: '每日奖励',
    game_rank1: '第1名',
    game_top10: '前 10%',
    game_top25: '前 25%',
    game_top40: '前 40%',
    game_top60: '前 60%',
    game_top80: '前 80%',
    game_top100: '前 100%',
    game_leaderboard: '排行榜',
    game_search_placeholder: '搜索玩家...',
    game_today: '今日',
    game_all_time: '历史',
    game_searching: '全球搜索中...',
    game_no_players: '未找到玩家。',
    alert_cooldown_title: '冷却中',
    alert_cooldown_msg: '您需要再等待 {minutes} 分钟才能观看广告获得生命。',
    alert_watch_ad_title: '观看广告',
    alert_watch_ad_msg: '模拟观看广告...\n\n您获得了1条命！',
    alert_claim: '领取',
    alert_ad_loading_title: '广告加载中',
    alert_ad_loading_msg: '广告正在加载，请几秒后重试。',
    alert_ad_unavailable_title: '广告不可用',
    alert_ad_unavailable_msg: '无法显示广告，请稍后再试。',
    alert_error_msg: '出了点问题，请重试。',
    alert_no_presses_title: '还没有按压',
    alert_no_presses_msg: '你需要至少按1次才能获得每日奖励。在时间结束前按下按钮，否则你什么都得不到！',

    tut_step: '第',
    tut_of: '步，共',
    tut1_heading: '你的分数',
    tut1_body: '每次存活的按压都会增加你的每日分数。一天结束时，那个数字就是一切——越高越好。',
    tut1_label: '今日按压次数',
    tut2_heading: '按钮',
    tut2_body: '一个按钮。一个问题：这次按压会终结一切吗？每次点击都在挑战你的运气——而按钮毫不留情。',
    tut3_heading: '安全度',
    tut3_body: '每次按压都会降低你的安全度。一旦降得太低，爆炸就不可避免。要知道何时停手——否则自食其果。',
    tut3_small: '爆炸后你的连击归零。\n及时停手，你的分数将被锁定。',
    tut4_heading: '每日排名',
    tut4_body: '你的分数每天与所有玩家排名比较。午夜时分排行榜重置，金币随之分配。',
    tut4_rank1: '第1名',
    tut4_top10: '前10%',
    tut4_top100: '前100%',
    tut5_heading: '装备自己',
    tut5_body: '金币换生存。在下次游戏前前往商店装备自己：',
    tut5_item_shield: '护盾——吸收一次爆炸',
    tut5_item_freeze: '冰冻——锁定一次安全度',
    tut5_item_life: '生命——爆炸后复活',
    tut5_item_upgrade: '升级——永久提升胜算',
    tut5_cta: '开始游戏',
    tut_tap: '点击继续',

    item_category_per_game: '每局',
    item_category_upgrade: '升级',
    item_extra_life_name: '额外生命',
    item_extra_life_desc: '每局+1条命。若按钮爆炸，可用一条命保留分数并将安全度重置为100%。',
    item_shield_name: '盾牌',
    item_shield_desc: '被动升级。每级增加10%概率自动阻挡一次爆炸。不损失分数或安全度。',
    item_gamble_name: '抽牌',
    item_gamble_desc: '每局一次。抽一张牌赌安全度：+10%、+20%、+30%、+50%，或-10%，或直接爆炸。高风险，高回报。',
    item_dare_name: '赌注',
    item_dare_desc: '每局一次。停下进度条设定安全度%，停下倍数设定奖励（×1–6）。接受交易后按一次：若存活，计数器直接跳升该倍数。',
    item_freeze_percentage_name: '冰块',
    item_freeze_percentage_desc: '每局+1个冰块。保证下一次按压100%安全，安全百分比不会下降。',
    item_safety_retention_name: '安全保留',
    item_safety_retention_desc: '永久升级。添加一个小概率，使按压时安全度不下降。',
    item_double_press_name: '暴击',
    item_double_press_desc: '永久升级。添加一个小概率，使单次按压计为两次按压。',
    item_luck_start_name: '幸运开局',
    item_luck_start_desc: '永久升级。将初始安全概率提升至100%以上，获得更安全的开局。',
};

export const translations: Record<Language, TranslationKeys> = { en, es, de, fr, zh };

/** Replace {param} placeholders in a translated string */
export function tf(str: string, params: Record<string, string | number>): string {
    return str.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? ''));
}
