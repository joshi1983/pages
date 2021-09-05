import { DataType } from './DataType.js';
import { ParseTreeTokenType } from '../ParseTreeTokenType.js';

const nonClassInstanceTypes = new Set([
	ParseTreeTokenType.BOOLEAN_LITERAL,
	ParseTreeTokenType.DICTIONARY_LITERAL,
	ParseTreeTokenType.LIST_LITERAL,
	ParseTreeTokenType.NUMBER_LITERAL,
	ParseTreeTokenType.STRING_LITERAL,
	ParseTreeTokenType.TUPLE_LITERAL
]);

export class ClassInstanceType extends DataType {
	constructor(className) {
		super("classInstance");
		this.className = className;
	}

	mayBeCompatibleWithValue(val) {
		if ((val instanceof Array) ||
		(val instanceof Map))
			return false;

		return typeof val === 'object';
	}

	mayBeCompatibleWith(token) {
		if (!DataType.mayBeData(token))
			return false;
		if (nonClassInstanceTypes.has(token.type))
			return false;

		return true;
	}

	toString() {
		return this.name + `(className=${this.className})`;
	}
};