import { isStrictIdentifier } from
'../isStrictIdentifier.js';
import { Token } from
'../../../../Token.js';

function isAssignmentOfInterest(tokens, i) {
	const token = tokens[i];
	if (token.s[0] !== ':')
		return false;
	if (token.s.length > 1 && !token.s.startsWith(':='))
		return false;

	const next = tokens[i + 1];
	if (token.s === ':') {
		if (next === undefined || next.lineIndex !== token.lineIndex ||
		next.colIndex - next.s.length !== token.colIndex)
			return false;

		if (next.s[0] !== '=')
			return false;
	}
	const prev = tokens[i - 1];
	if (prev === undefined || !isStrictIdentifier(prev.s))
		return false;

	return true;
}

export function processAssignments(tokens) {
	for (let i = 1; i < tokens.length; i++) {
		if (isAssignmentOfInterest(tokens, i)) {
			const leftVariableToken = tokens[i - 1];
			const makeToken = new Token('make', leftVariableToken.colIndex, leftVariableToken.lineIndex);
			leftVariableToken.s = '"' + leftVariableToken.s;
			let numToRemove = 2;
			const token = tokens[i];
			const afterToken = tokens[i + 1];
			if (token.s === ':') {
				if (afterToken.s === '=')
					numToRemove++;
				else
					afterToken.s = afterToken.s.substring(1); // remove the leading '='.
			}
			const beforeVariable = tokens[i - 2];
			let spliceStartIndex = i - 1;
			if (beforeVariable !== undefined &&
			beforeVariable.s.toLowerCase() === 'new') {
				spliceStartIndex--;
				numToRemove++;
			}
			tokens.splice(spliceStartIndex, numToRemove, makeToken, leftVariableToken);
		}
	}
};