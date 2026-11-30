/* Pick an Italian voice for the device speech engine. No audio files. */
(function (root, factory) {
  const S = factory();
  if (typeof module === 'object' && module.exports) module.exports = S; else root.ItSpeech = S;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function isItalian(lang) { return /^it([-_]|$)/i.test(String(lang || '')); }
  // Prefer a voice installed on the device. Otherwise any Italian voice.
  function pickVoice(voices) {
    const it = [];
    for (const v of voices || []) if (v && isItalian(v.lang)) it.push(v);
    return it.find(v => v.localService) || it[0] || null;
  }
  return { isItalian, pickVoice };
});
