import { findToken } from
'../../../../helpers/findToken.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';

export function getMockTokenValuesMap(tree, tokenValues, logger) {
	if ((typeof tree !== 'object') || tree === null)
		throw new Error(`tree must be a ParseTreeToken but found ${tree}`);
	if (typeof logger !== 'function')
		throw new Error(`logger must be a function but found ${logger}`);

	const result = new Map();
	if (tokenValues !== undefined && tokenValues.length !== 0) {
		if (!(tokenValues instanceof Array))
			throw new Error(`tokenValues must either be undefined or an Array but found ${tokenValues}`);

		const tokens = flatten(tree);
		for (const tokenValuesInfo of tokenValues) {
			const tok = findToken(tokenValuesInfo.token, tokens, logger);
			if (tok === undefined)
				return;

			result.set(tok, tokenValuesInfo.value);
		}
	}
	return result;
};