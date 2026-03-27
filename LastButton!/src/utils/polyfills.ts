import { sha256 } from 'js-sha256';

if (typeof global.crypto === 'undefined' || !(global.crypto as any).subtle) {
    (global as any).crypto = {
        getRandomValues: (arr: Uint8Array) => {
            for (let i = 0; i < arr.length; i++) {
                arr[i] = Math.floor(Math.random() * 256);
            }
            return arr;
        },
        subtle: {
            digest: async (_algorithm: string, data: ArrayBuffer) => {
                const bytes = Array.from(new Uint8Array(data));
                const hex = sha256(bytes);
                const result = new Uint8Array((hex.match(/.{2}/g) ?? []).map(b => parseInt(b, 16)));
                return result.buffer;
            },
        },
    };
}
