// Runs one program with the Adz runtime, off the page's thread, so the page stays usable and the run can be stopped.
let lines = 0;
const send = (kind, text) => {
  if (lines++ < 5000) postMessage({ kind, text });
  else if (lines === 5001) postMessage({ kind: 'error', text: 'Output cut off after 5000 lines.' });
};
onmessage = event => {
  self.Module = {
    print: line => send('out', line),
    printErr: line => send('error', line),
    onRuntimeInitialized: () => {
      const started = performance.now();
      let ok = false;
      try {
        Module.ccall('adz_file', null, ['string', 'string'], ['/main.adz', event.data]);
        ok = Module.ccall('adz_run', 'number', ['string'], ['/main.adz']) === 0;
      } catch (e) {
        console.error(e);
        send('error', 'The program ran out of memory or stack space. Try a smaller input or less recursion.');
      }
      postMessage({ kind: 'done', ok, ms: Math.round(performance.now() - started) });
    }
  };
  importScripts('adz.js');
};
