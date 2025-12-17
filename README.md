# Writeup

This project is using most of my standard Vue project template, so there is some additional setup and tooling that I typically include for real-world projects that is here and unused. The template was originally derived from the Vitesse Vue template by Anthony Fu (antfu).

If I were to continue developing this further, the next steps would likely be adding tests, internationalization (translations), and finishing ARIA/accessibility work. I intentionally did not complete those items because I did not believe they were required for this task. I did start on some of them but decided to submit the project as-is. If you’d like to see those additions done, I’d be happy to do it!

I used an unnecessary store rather than keeping all state local to MetronomeView.vue. In practice, a store would be more useful if the state were persisted (for example, saving and restoring settings between sessions). Without persistence, the store isn’t strictly necessary here, but I included it to demonstrate Pina use.

## Relevant files
- services/audio/
- src/components/Metronome/
- views/MetronomeView.vue
- store/metronomeStore.ts

One potential concern is the use of setTimeout, which could be problematic on very slow devices? I’ve read about alternative approaches such as using AudioWorklet or ScriptProcessor callbacks, or even offloading timing logic to a worker thread? I’d be very interested in learning more about how you typically utilize the Web Audio API. That said, the current implementation has worked reliably across all of my testing.

## Running the project
```bash
git clone <repo>
npm install
npm run dev
```
