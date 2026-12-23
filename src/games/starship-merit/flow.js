// The story's entry points: Begin, Continue, New game. More are added as each part of the game is built.
export function flow(env) {
  env.beginGame = () => { env.update((s) => { s.started = true; }); env.go('title'); };
  env.continueGame = () => { env.go('title'); };
  env.openBook = () => {};
}
