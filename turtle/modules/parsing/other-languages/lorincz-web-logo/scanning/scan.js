import { migrationData } from
'../LorinczWebLogoCommands.js';
import { removeUncommentedSemicolons } from
'./removeUncommentedSemicolons.js';
import { sanitizeTokens } from
'./token-sanitizers/sanitizeTokens.js';
import { scanWithMigration } from
'../../../../components/code-editor/code-fixer/fixers/helpers/scanWithMigration.js';

export function scan(code) {
	code = removeUncommentedSemicolons(code);
	const tokens = scanWithMigration(code, migrationData);
	sanitizeTokens(tokens);
	return tokens;
};