import { DataTypes } from
'../../../../../modules/parsing/data-types/DataTypes.js';
import { findToken } from
'../../../../helpers/findToken.js';
import { flatten } from
'../../../../../modules/parsing/generic-parsing-utilities/flatten.js';
await DataTypes.asyncInit();

export function getMockTokenTypesMap(tree, tokenTypes, logger) {
	if ((typeof tree !== 'object') || tree === null)
		throw new Error(`tree must be a ParseTreeToken but found ${tree}`);
	if (typeof logger !== 'function')
		throw new Error(`logger must be a function but found ${logger}`);

	const result = new Map();
	if (tokenTypes !== undefined && tokenTypes.length !== 0) {
		if (!(tokenTypes instanceof Array))
			throw new Error(`tokenTypes must either be undefined or an Array but found ${tokenTypes}`);

		const tokens = flatten(tree);
		for (const tokenTypesInfo of tokenTypes) {
			const tok = findToken(tokenTypesInfo.token, tokens, logger);
			if (tok === undefined)
				return;

			result.set(tok, new DataTypes(tokenTypesInfo.types));
		}
	}
	return result;
};