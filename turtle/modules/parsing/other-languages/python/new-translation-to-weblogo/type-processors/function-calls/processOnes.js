import { processDuplicatingValue } from
'./processZeros.js';

export function processOnes(token, result, cachedParseTree, settings) {
	processDuplicatingValue(1, token, result, cachedParseTree, settings);
};