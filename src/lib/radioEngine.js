/** Live HLS from The Lot Radio (Livepeer) — https://www.thelotradio.com/ */
const STREAM_URL =
  "https://playback.livepeer.studio/hls/85c28sa2o8wppm58/index.m3u8";
const RETRY_MS = 5000;
const BUFFERING_INDICATOR_MS = 2500;

const HLS_CONFIG = {
  enableWorker: true,
  lowLatencyMode: false,
  backBufferLength: 30,
  maxBufferLength: 45,
  maxMaxBufferLength: 90,
  manifestLoadingMaxRetry: 8,
  levelLoadingMaxRetry: 8,
  fragLoadingMaxRetry: 8,
};

/** play() rejections meaning "interrupted / needs a gesture", not a dead stream. */
const isBenignPlayError = (err) =>
  err?.name === "AbortError" || err?.name === "NotAllowedError";

/**
 * Framework-free player for the radio stream. hls.js is loaded on first play,
 * so it stays out of the main bundle. `onChange` receives
 * { playing, loading, reconnecting } whenever any of them changes.
 */
export const createRadioEngine = (audio, onChange) => {
  let state = { playing: false, loading: false, reconnecting: false };
  let hls = null;
  let retryTimer = 0;
  let bufferTimer = 0;
  let attachToken = 0; // invalidates attach() calls superseded while hls.js loads
  let wantPlay = false;
  let attached = false;

  const update = (patch) => {
    const next = { ...state, ...patch };
    const same = Object.keys(next).every((key) => next[key] === state[key]);
    if (same) return;
    state = next;
    onChange(state);
  };

  const clearRetry = () => clearTimeout(retryTimer);
  const clearBuffer = () => clearTimeout(bufferTimer);

  const destroyHls = () => {
    hls?.destroy();
    hls = null;
    attached = false;
  };

  const markPlaying = () =>
    update({ playing: true, loading: false, reconnecting: false });

  const reconnect = () => {
    if (!wantPlay) {
      update({ loading: false, reconnecting: false });
      return;
    }
    clearRetry();
    clearBuffer();
    update({ reconnecting: true, loading: true, playing: false });
    attached = false;
    retryTimer = setTimeout(() => {
      if (!wantPlay) return;
      attach();
      audio.play().catch(() => {}); // next retry or the user will handle it
    }, RETRY_MS);
  };

  const onStreamReady = () => {
    attached = true;
    update({ reconnecting: false });
    if (!wantPlay) {
      update({ loading: false });
      return;
    }
    audio
      .play()
      .then(markPlaying)
      .catch((err) =>
        isBenignPlayError(err) ? update({ loading: false }) : reconnect(),
      );
  };

  const attach = async () => {
    const token = ++attachToken;
    destroyHls();
    update({ loading: true });

    let Hls;
    try {
      ({ default: Hls } = await import("hls.js"));
    } catch {
      if (token === attachToken) reconnect();
      return;
    }
    if (token !== attachToken) return;

    // Prefer hls.js: Chromium often reports canPlayType(mpegurl) but can't play it.
    if (Hls.isSupported()) {
      const instance = new Hls(HLS_CONFIG);
      hls = instance;
      instance.loadSource(STREAM_URL);
      instance.attachMedia(audio);
      instance.on(Hls.Events.MANIFEST_PARSED, onStreamReady);
      instance.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) instance.startLoad();
        else if (data.type === Hls.ErrorTypes.MEDIA_ERROR)
          instance.recoverMediaError();
        else {
          destroyHls();
          reconnect();
        }
      });
    } else if (audio.canPlayType("application/vnd.apple.mpegurl")) {
      audio.onerror = () => wantPlay && reconnect();
      audio.src = STREAM_URL;
      audio.addEventListener("loadedmetadata", onStreamReady, { once: true });
      audio.load();
    } else {
      reconnect();
    }
  };

  const start = async () => {
    wantPlay = true;
    update({ loading: true, reconnecting: false });
    if (!attached) {
      attach();
      return;
    }
    try {
      await audio.play();
      markPlaying();
    } catch (err) {
      if (isBenignPlayError(err)) update({ loading: false });
      else attach();
    }
  };

  const stop = () => {
    wantPlay = false;
    clearRetry();
    clearBuffer();
    audio.pause();
    audio.onerror = null;
    update({ playing: false, loading: false, reconnecting: false });
  };

  const toggle = () => {
    const { playing, loading, reconnecting } = state;
    if (playing || (loading && wantPlay && !reconnecting)) stop();
    else start();
  };

  const listeners = {
    playing: () => {
      clearBuffer();
      markPlaying();
    },
    pause: () => update({ playing: false }),
    waiting: () => {
      clearBuffer();
      bufferTimer = setTimeout(() => {
        if (wantPlay) update({ loading: true });
      }, BUFFERING_INDICATOR_MS);
    },
    canplay: () => {
      clearBuffer();
      update({ loading: false, reconnecting: false });
    },
  };
  Object.entries(listeners).forEach(([event, handler]) =>
    audio.addEventListener(event, handler),
  );

  const destroy = () => {
    attachToken += 1;
    clearRetry();
    clearBuffer();
    destroyHls();
    Object.entries(listeners).forEach(([event, handler]) =>
      audio.removeEventListener(event, handler),
    );
  };

  return { toggle, destroy };
};
