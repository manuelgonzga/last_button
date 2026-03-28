/**
 * Mock data for the Shop system
 */

export interface ShopItem {
    id: 'extra_life' | 'shield' | 'freeze_percentage' | 'safety_retention' | 'double_press' | 'luck_start' | 'gamble' | 'dare';
    name: string;
    description: string;
    basePrice: number;
    priceMultiplier: number; // Price = basePrice * Math.pow(multiplier, currentLevel)
    category: 'PER GAME' | 'UPGRADE';
    iconName: any; // Feather icon name
    iconColor: string;
}

export const SHOP_ITEMS: ShopItem[] = [
    {
        id: 'extra_life',
        name: 'EXTRA LIFE',
        description: '+1 Life per Game. If you explode, you can use a life to keep your score and reset safety to 100%.',
        basePrice: 250,
        priceMultiplier: 1.6, // (250, 400, 640...)
        category: 'PER GAME',
        iconName: 'heart',
        iconColor: '#D4AF37', // Gold
    },
    {
        id: 'shield',
        name: 'SHIELD',
        description: 'Permanent Upgrade. Gives a passive chance to survive an explosion: 10% / 20% / 30% depending on level.',
        basePrice: 210,
        priceMultiplier: 1.5, // (210, 315, 472...)
        category: 'UPGRADE',
        iconName: 'shield',
        iconColor: '#4A90E2', // Blue
    },
    {
        id: 'gamble',
        name: 'CARD DRAW',
        description: 'Per Game. Draw a random card: +5%, +10%, +20%, +30% safety, -10% safety, or instant explosion. Safety is capped at 100%. Only usable below 100% safety.',
        basePrice: 130,
        priceMultiplier: 1.4,
        category: 'PER GAME',
        iconName: 'layers',
        iconColor: '#FF6B9D',
    },
    {
        id: 'freeze_percentage',
        name: 'ICE BLOCK',
        description: '+1 Ice Block per Game. Guarantees that your next press is 100% safe and your safety percentage will not drop.',
        basePrice: 120,
        priceMultiplier: 1.5, // (120, 180, 270...)
        category: 'PER GAME',
        iconName: 'cloud-snow',
        iconColor: '#9B9B9B', // Gray/Silver
    },
    {
        id: 'safety_retention',
        name: 'SAFETY RETENTION',
        description: 'Permanent Upgrade. Adds a small chance that your safety % does NOT decrease when you press.',
        basePrice: 200,
        priceMultiplier: 1.6, // (200, 320, 512...)
        category: 'UPGRADE',
        iconName: 'battery-charging',
        iconColor: '#50E3C2', // Mint/Cyan
    },
    {
        id: 'double_press',
        name: 'CRITICAL HIT',
        description: 'Permanent Upgrade. Adds a small chance that a single press counts as TWO presses.',
        basePrice: 150,
        priceMultiplier: 1.5, // (150, 225, 337...)
        category: 'UPGRADE',
        iconName: 'crosshair',
        iconColor: '#BD10E0', // Purple
    },
    {
        id: 'luck_start',
        name: 'LUCK START',
        description: 'Permanent Upgrade. Increases your starting safety probability above 100%, giving a safer start.',
        basePrice: 210,
        priceMultiplier: 1.4, // (210, 294, 411...)
        category: 'UPGRADE',
        iconName: 'star',
        iconColor: '#F5A623', // Orange
    },
    {
        id: 'dare',
        name: 'DARE',
        description: 'Per Game. Stop the bar and the multiplier, then choose whether to accept the deal: complete those presses at that safety %. Consumed on accept.',
        basePrice: 200,
        priceMultiplier: 1.5,
        category: 'PER GAME',
        iconName: 'activity',
        iconColor: '#FF4500',
    },
];

/**
 * Get tier label based on rank (Kept for GameScreen TopBar)
 */
export function getRankTier(rank: number): string {
    if (rank === 1) return '🥇 #1';
    if (rank <= 10) return `🏆 #${rank}`;
    if (rank <= 50) return `⭐ #${rank}`;
    return `#${rank}`;
}

/**
 * Coin reward based on rank. (Kept for GameScreen TopBar logic)
 */
export function getCoinsForRank(rank: number): number {
    if (rank === 1) return 500;
    if (rank <= 10) return 400;
    if (rank <= 25) return 300;
    if (rank <= 40) return 220;
    if (rank <= 60) return 160;
    if (rank <= 80) return 120;
    return 100;
}
