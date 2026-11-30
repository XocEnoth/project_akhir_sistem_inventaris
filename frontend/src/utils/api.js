function hasReadyApi() {
    const api = window.pywebview?.api;
    return Boolean(api && Object.keys(api).length > 0);
}

function waitForPywebviewReady(timeoutMs = 2500) {
    if (hasReadyApi()) {
        return Promise.resolve(true);
    }

    return new Promise((resolve) => {
        let settled = false;
        let timeoutId;

        function finish() {
            if (settled) return;
            settled = true;
            clearTimeout(timeoutId);
            window.removeEventListener("pywebviewready", finish);
            resolve(hasReadyApi());
        }

        window.addEventListener("pywebviewready", finish);
        timeoutId = setTimeout(finish, timeoutMs);

        if (hasReadyApi()) {
            finish();
        }
    });
}

export async function callApi(methodName, ...args) {
    if (!hasReadyApi()) {
        await waitForPywebviewReady();
    }

    const fn = window.pywebview?.api?.[methodName];
    if (!fn) {
        return {
            success: false,
            message: "Koneksi backend Python belum tersedia.",
        };
    }

    try {
        const res = await fn(...args);
        if (!res) {
            return {
                success: false,
                message: "Respon dari server tidak valid.",
            };
        }
        return res;
    } catch (error) {
        return {
            success: false,
            message: error?.message || "Terjadi kesalahan pada sistem.",
        };
    }
}
