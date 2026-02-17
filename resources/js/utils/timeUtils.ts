import { focusLastLogEntry } from "vendor/opcodesio/log-viewer/resources/js/keyboardNavigation/shared";

export function calculateCountdown(start_date_formatted) {

    const examStart = new Date(start_date_formatted); // assume this is local
    const now = new Date();
    let timeDiff = examStart.getTime() - now.getTime();

    if (timeDiff <= 0) {
        return "0m : 0s";
    }

    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    timeDiff %= (1000 * 60 * 60 * 24);
    const hours = Math.floor(timeDiff / (1000 * 60 * 60));
    timeDiff %= (1000 * 60 * 60);
    const minutes = Math.floor(timeDiff / (1000 * 60));
    timeDiff %= (1000 * 60);
    const seconds = Math.floor(timeDiff / 1000);

    if (days === 0 && hours === 0) {
        return `${minutes}m : ${seconds}s`;
    }

    if (days === 0) {
        return `${hours}h : ${minutes}m : ${seconds}s`;
    }

    return `${days}d : ${hours}h : ${minutes}m : ${seconds}s`;
}

