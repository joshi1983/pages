function isOfInterest(tokens, i) {
	const token = tokens[i];
	if (token.s[0] === '#')
		return true;

	if (token.s[0] !== '/')
		return false;

	if (token.s === '//')
		return true;

	const next = tokens[i + 1];
	if (next === undefined)
		return false;

	if (token.s === '/' && next.s === '/')
		return true;

	return false;
}

export function convertLorinczCommentsToWebLogo(tokens) {
	for (let i = 0; i < tokens.length; i++) {
		if (isOfInterest(tokens, i)) {
			let j = i + 1;
			const token = tokens[i];
			if (token.s[0] === '#')
				token.s = ';' + token.s.substring(1);
			else if (token.s === '//')
				token.s = ';';
			else {
				token.s = '; ';
				j++;
			}
			for (; j < tokens.length; j++) {
				const jToken = tokens[j];
				if (jToken.lineIndex !== token.lineIndex) {
					break;
				}
				const prev = tokens[j - 1];
				token.s += ' '.repeat(jToken.colIndex - jToken.s.length - prev.colIndex)
					+ jToken.s;
			}
			tokens.splice(i + 1, j - i - 1);
		}
	}
};