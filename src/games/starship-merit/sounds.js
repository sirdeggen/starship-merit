// The sound of a 1950s space picture on a quiet radio. Filled in by the sound step; every name is already used by the screens.
export function createSounds(audio) {
  const api = { enabled: true, play() {}, hum() {}, bed() {}, setEnabled(v) { api.enabled = v; }, chapter: 1 };
  return api;
}
