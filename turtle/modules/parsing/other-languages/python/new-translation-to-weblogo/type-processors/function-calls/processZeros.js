import { filterBracketsAndCommas } from
'../helpers/filterBracketsAndCommas.js';
import { processToken } from '../processToken.js';

export function processDuplicatingValue(val, token, result, cachedParseTree, settings) {
	const argList = token.children[0];
	if (argList === undefined)
		return;

	const parameterTokens = filterBracketsAndCommas(argList.children);
	if (parameterTokens.length !== 0) {
		const argToken = parameterTokens[0];
		const val = cachedParseTree.getTokenValues().get(argToken);
		if (Number.isInteger(val)) {
			result.append(`(duplicate 0 ${val})`);
			return;
		}
		result.append('(duplicate 0 ');
		processToken(argToken, result, cachedParseTree, settings);
		result.append(' )');
	}
};

export function processZeros(token, result, cachedParseTree, settings) {
	processDuplicatingValue(0, token, result, cachedParseTree, settings);
};