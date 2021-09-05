import { LogoScanner } from
'../../../LogoScanner.js';
import { removeUncommentedSemicolons } from
'./removeUncommentedSemicolons.js';
import { sanitizeTokens } from
'./token-sanitizers/sanitizeTokens.js';
await LogoScanner.asyncInit();

export function scan(code) {
	code = removeUncommentedSemicolons(code);
	const tokens = LogoScanner.scan(code);
	sanitizeTokens(tokens);
	return tokens;
};