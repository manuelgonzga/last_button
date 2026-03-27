import TelemetryDeck from '@telemetrydeck/sdk';

const APP_ID = '563AC179-5F0D-4189-8E6E-3ACF51282F86';

let td: TelemetryDeck | null = null;

export function initTelemetry(userId: string) {
    td = new TelemetryDeck({
        appID: APP_ID,
        clientUser: userId,
    });
}

export async function trackAppOpen() {
    if (!td) return;
    await td.signal('app_open');
}

export async function trackShopPurchase(itemId: string, coinsSpent: number) {
    if (!td) return;
    await td.signal('shop_purchase', {
        item: itemId,
        coins_spent: String(coinsSpent),
    });
}

export async function trackAdWatched() {
    if (!td) return;
    await td.signal('ad_watched');
}
