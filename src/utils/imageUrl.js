import { API_BASE_URL } from "./constants";

export function resolveImageUrl(imageUrl) {
    if (!imageUrl) return "";

    try {
        return new URL(imageUrl, API_BASE_URL).toString();
    } catch {
        return imageUrl;
    }
}