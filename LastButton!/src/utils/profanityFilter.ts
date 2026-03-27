/**
 * Profanity filter for usernames.
 * Checks against a comprehensive blocklist of offensive words in English and Spanish.
 * Uses substring matching to catch variations like "a$$hole" or "sh1t".
 */

const BLOCKED_WORDS: string[] = [
    // English profanity & slurs (Expanded)
    'fuck', 'shit', 'ass', 'bitch', 'bastard', 'damn', 'dick', 'cock',
    'pussy', 'cunt', 'whore', 'slut', 'fag', 'faggot', 'nigger', 'nigga',
    'retard', 'rape', 'penis', 'vagina', 'anus', 'porn', 'nazi',
    'hitler', 'holocaust', 'kike', 'spic', 'wetback', 'chink',
    'gook', 'tranny', 'dyke', 'twat', 'wanker', 'tosser', 'bollocks',
    'prick', 'arsehole', 'asshole', 'motherfucker', 'cocksucker',
    'blowjob', 'boobs', 'tits', 'cum', 'jizz', 'dildo', 'masturbate',
    'pedophile', 'pedo', 'incest', 'bestiality', 'kkk', 'suicide',
    'kill', 'murder', 'terrorist', 'osama', 'binladen', 'slutty',
    'skank', 'slag', 'bimbo', 'bukkake', 'smut', 'erotic', 'hentai',
    'escort', 'hooker', 'prostitute', 'schlampe', 'cyka', 'blyat',
    'chode', 'clitoris', 'coochie', 'cooter', 'cumshot', 'ejaculate',
    'fellatio', 'foreskin', 'scrotum', 'semen', 'spermaceti', 'testicles',
    'twink', 'sodomy', 'vulva', 'wincest', 'yaoi', 'yuri', 'zoophilia',
    'simp', 'incel', 'cuck', 'cuckold', 'soyboy', 'libtard', 'magat',
    'snowflake', 'retarded', 'autistic', 'schizo', 'spastic',

    // Spanish profanity & slurs (Expanded)
    'puta', 'puto', 'mierda', 'joder', 'coño', 'cono', 'cabron', 'cabrón',
    'pendejo', 'verga', 'chingar', 'chinga', 'pinche', 'culero', 'marica',
    'maricon', 'maricón', 'zorra', 'gilipollas', 'hostia', 'pollas',
    'capullo', 'subnormal', 'imbecil', 'imbécil', 'hijo de puta',
    'hdp', 'ctm', 'conchatumadre', 'gonorrea', 'malparido', 'malparida',
    'mamaguevo', 'coger', 'follar', 'pajero', 'pajera', 'pija', 'chupar',
    'chupapollas', 'soplapollas', 'tocateja', 'cerote', 'panocha', 'papaya',
    'chocho', 'concha', 'cagon', 'cagón', 'mierdoso', 'pendejada', 'semen',
    'culiao', 'culia', 'weon', 'huevon', 'huevón', 'weón', 'wea', 'conchetumadre',
    'gil', 'tarado', 'retrasado', 'mongolo', 'sudaca', 'killo', 'killa',
    'putita', 'golfa', 'ramera', 'prostituta', 'guarra', 'cerda', 'cojon',
    'cojones', 'pelotas', 'huevo', 'huevos', 'macaco', 'mono', 'indio',
    'nazi', 'facha', 'podemita', 'comunista', 'facha', 'perra', 'perro',
    'cornudo', 'mariconazo', 'machirulo', 'feminazi', 'putero',

    // Common leetspeak / evasion patterns / bypasses
    'f4ck', 'fvck', 'sh1t', 'b1tch', 'd1ck', 'a55', 'f@g', 'n1gger',
    'n1gga', 'p0rn', 'r4pe', 'pvt0', 'pvta', 'p0ta', 'p0t0', 'm1erda',
    'c0n0', 'c0no', 'v3rga', 'ch1nga', 'cvr0', 'm4r1ca', 'z0rra', 'h0st1a',
    'p0lla', 'hdp', 'lcdtm', 'lpm', 'lpmqtp', 'ptm', 'vetealv', 'alv',
    'pr0n', 'sx', 's3x', 's3x0', 'nigga', 'nigg3r', 'nigg4', 'n1gg4',
    'f4ggot', 'f4gg0t', 'phuck', 'phuk', 'b!tch', 'sh!t', 'pu$$y',
    'c0ck', 'p3n1s', 'v4g1na', '4nus', 'cunt', 'c0nt',
];

/**
 * Normalizes a string for comparison:
 * - Lowercases
 * - Replaces common letter substitutions (1→i, 0→o, @→a, 3→e, 5→s, $→s)
 * - Removes non-alphanumeric characters (spaces, underscores, dashes, dots)
 */
function normalize(input: string): string {
    return input
        .toLowerCase()
        .replace(/1/g, 'i')
        .replace(/0/g, 'o')
        .replace(/@/g, 'a')
        .replace(/3/g, 'e')
        .replace(/5/g, 's')
        .replace(/\$/g, 's')
        .replace(/4/g, 'a')
        .replace(/7/g, 't')
        .replace(/[^a-záéíóúñü]/g, '');
}

/**
 * Checks if a username contains offensive content.
 * @returns true if the username is offensive and should be blocked.
 */
export function isOffensiveUsername(username: string): boolean {
    const normalized = normalize(username);

    for (const word of BLOCKED_WORDS) {
        const normalizedWord = normalize(word);
        if (normalizedWord.length > 0 && normalized.includes(normalizedWord)) {
            return true;
        }
    }

    return false;
}
