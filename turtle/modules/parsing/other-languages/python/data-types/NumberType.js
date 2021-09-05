import { DataType } from './DataType.js';
import { isNumber } from '../../../../isNumber.js';
import { ParseTreeTokenType } from '../ParseTreeTokenType.js';

const nonNumberTypes = new Set([
	ParseTreeTokenType.BOOLEAN_LITERAL,
	ParseTreeTokenType.DICTIONARY_LITERAL,
	ParseTreeTokenType.LIST_LITERAL,
	ParseTreeTokenType.STRING_LITERAL,
	ParseTreeTokenType.TUPLE_LITERAL
]);

export class NumberType extends DataType {
	constructor() {
		super("num");
	}

	mayBeCompatibleWithValue(val) {
		return isNumber(val);
	}

	mayBeCompatibleWith(token) {
		if (!DataType.mayBeData(token))
			return false;
		if (nonNumberTypes.has(token.type))
			return false;

		return true;
	}
}