/* Parses a typed or spoken meal line, e.g. "Chicken bowl 620 kcal P42 C58 F18". */
(function (root) {
  'use strict';

  var NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
  function toNum(s) { return parseFloat(String(s).replace(/,/g, '')); }

  function parseEntry(input) {
    var text = String(input || '').trim();
    if (!text) return { error: 'Type a meal first.' };

    var out = { name: '', kcal: null, p: 0, c: 0, f: 0 };

    var kcalRe = new RegExp(NUM + '\\s*(?:kcal|cal|calories)\\b', 'i');
    var k = text.match(kcalRe);
    if (k) {
      out.kcal = Math.round(toNum(k[1]));
      text = text.replace(k[0], ' ');
    }

    var macros = [
      ['p', new RegExp('\\b(?:p|protein)\\s*:?\\s*' + NUM + '\\s*g?\\b', 'i')],
      ['c', new RegExp('\\b(?:c|carbs?|carbohydrates)\\s*:?\\s*' + NUM + '\\s*g?\\b', 'i')],
      ['f', new RegExp('\\b(?:f|fat)\\s*:?\\s*' + NUM + '\\s*g?\\b', 'i')]
    ];
    macros.forEach(function (pair) {
      var m = text.match(pair[1]);
      if (m) {
        out[pair[0]] = toNum(m[1]);
        text = text.replace(m[0], ' ');
      }
    });

    var name = text
      .replace(/\s+/g, ' ')
      .replace(/^[\s,·:\-–]+|[\s,·:\-–]+$/g, '')
      .trim();
    out.name = name || 'Meal';

    if (out.kcal === null) {
      return { error: 'Add calories, e.g. Chicken bowl 620 kcal P42 C58 F18.' };
    }
    return out;
  }

  var api = { parseEntry: parseEntry };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FoodParse = api;
})(typeof window !== 'undefined' ? window : globalThis);
