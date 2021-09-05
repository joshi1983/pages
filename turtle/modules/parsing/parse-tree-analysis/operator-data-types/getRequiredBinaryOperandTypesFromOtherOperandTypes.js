import { isNum } from
'../command-data-types/isNum.js';
import { isString } from
'../command-data-types/isString.js';
import { Operators } from
'../../Operators.js';
await Operators.asyncInit();

export const comparisonOperators = new Set([
	'<', '>', '<=', '>='
]); // We might want to include '<>' and '=' later.

export function getRequiredBinaryOperandTypesFromOtherOperandTypes(
symbol, otherOperandTypes) {
	if (comparisonOperators.has(symbol)) {
		if (isNum(otherOperandTypes))
			return 'num';
		else if (isString(otherOperandTypes))
			return 'string';

	}
	// for = and <>, we don't want the data types constrained at all.
	if (symbol === '=' || symbol === '<>')
		return;
	
	const info = Operators.getOperatorInfo(symbol);
	if (info !== undefined && info.args !== undefined) {
		return info.args[0];
		// If/when operand types might be different between left and right,
		// we'll need the 0 in info.args[0] replaced with a variable.
	}
};