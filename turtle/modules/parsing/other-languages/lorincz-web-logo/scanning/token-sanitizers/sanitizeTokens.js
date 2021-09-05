import { convertLorinczCommentsToWebLogo } from
'./convertLorinczCommentsToWebLogo.js';
import { fetchJson } from
'../../../../../fetchJson.js';
import { processAssignments } from './processAssignments.js';
import { processCommandNames } from
'../../../../../components/code-editor/code-fixer/fixers/helpers/scanWithMigration.js';
import { processLearn } from './processLearn.js';
import { processVariableReads } from './processVariableReads.js';
import { sanitizeMigrationInfo } from
'../../../../../components/code-editor/code-fixer/fixers/helpers/sanitizeMigrationInfo.js';

const migrationInfo = await fetchJson('json/logo-migrations/lorinczWebLogoInterpreter.json');
sanitizeMigrationInfo(migrationInfo);

function _processCommandNames(webLogoTokens) {
	processVariableReads(webLogoTokens);
	processCommandNames(webLogoTokens, migrationInfo);
}

const sanitizers = [
	convertLorinczCommentsToWebLogo,
	processAssignments,
	_processCommandNames,
	processLearn
];

export function sanitizeTokens(tokens) {
	if (!(tokens instanceof Array))
		throw new Error(`tokens must be an Array but found ${tokens}`);

	for (const sanitize of sanitizers)
		sanitize(tokens);
};