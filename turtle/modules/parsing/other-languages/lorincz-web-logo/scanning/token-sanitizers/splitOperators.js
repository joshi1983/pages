import { Token } from
'../../../../Token.js';

const symbols = ['!', '&', '|', '%'];

function isOfInterest(tokens, i) {
	const token = tokens[i];
	const s = token.s;
	const ch = s[0];
	if (ch === '"' || ch === "'" || ch === ';')
		return false; // string literals and comments might have &, |, % for other reasons.

	for (const symbol of symbols) {
		if (s !== symbol && s.indexOf(symbol) !== -1)
			return true;
	}
	return false;
}

export function splitOperators(tokens) {
	for (let i = 0; i < tokens.length; i++) {
		if (isOfInterest(tokens, i)) {
			const token = tokens[i];
			const s = token.s;
			for (const symbol of symbols) {
				if (s === symbol)
					continue;
				if (s.startsWith(symbol)) {
					const after = s.substring(symbol.length);
					token.s = symbol;
					tokens.splice(i + 1, 0, new Token(after,
						token.colIndex, token.lineIndex));
					token.colIndex = Math.max(0, token.colIndex - after.length);
					i++;
					break;
				}
				else if (s.endsWith(symbol)) {
					tokens.splice(i + 1, 0, new Token(symbol,
						token.colIndex, token.lineIndex));
					token.s = s.substring(0, s.length - 1);
					token.colIndex = Math.max(0, token.colIndex - symbol.length);
					i++;
					break;
				}
				else {
					const index = s.indexOf(symbol);
					if (index > 0) {
						const before = s.substring(0, index);
						const after = s.substring(index + symbol.length);
						const operatorToken = new Token(symbol,
							Math.max(0, token.colIndex - after.length), token.lineIndex);
						const afterToken = new Token(after,
							token.colIndex, token.lineIndex);
						token.s = before;
						token.colIndex = Math.max(0, token.colIndex - symbol.length - after.length);
						tokens.splice(index + 1, 0, operatorToken, afterToken);						
						i++;
						break;
					}
				}
			}
		}
	}
};