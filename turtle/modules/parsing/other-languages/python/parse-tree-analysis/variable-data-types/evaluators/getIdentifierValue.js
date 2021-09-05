import { isNumber } from
'../../../../../../isNumber.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';
import { PythonFunctions } from
'../../../PythonFunctions.js';

export function getIdentifierValue(token) {
	let info;
	if (token.children.length === 0) {
		info = PythonFunctions.getFunctionInfo(token.val, undefined);
	}
	else if (token.children.length === 1) {
		const child = token.children[0];
		if (child.children.length !== 1 ||
		child.type !== ParseTreeTokenType.DOT)
			return;

		const grandChild = child.children[0];
		if (grandChild.type !== ParseTreeTokenType.IDENTIFIER)
			return;

		info = PythonFunctions.getFunctionInfo(grandChild.val, token.val);
	}
	if (info !== undefined && info.isConstant &&
	info.translateToCommand !== undefined) {
		if (info.translateToCommand === 'pi')
			return Math.PI;

		const returnVal = parseFloat(info.translateToCommand.trim());
		if (isNumber(returnVal))
			return returnVal;
	}
};