import { migrationData } from
'../../LorinczWebLogoCommands.js';
import { processAssignments } from './processAssignments.js';
import { processLearn } from './processLearn.js';
import { processScanTokenOperators } from
'../../../../../components/code-editor/code-fixer/fixers/helpers/processScanTokenOperators.js';
import { processVariableReads } from './processVariableReads.js';
import { splitOperators } from
'./splitOperators.js';

function processOperators(tokens) {
	processScanTokenOperators(tokens, migrationData);
}

const sanitizers = [
	processAssignments,
	processLearn,
	splitOperators,
	processVariableReads,
	processOperators
];

export function sanitizeTokens(tokens) {
	if (!(tokens instanceof Array))
		throw new Error(`tokens must be an Array but found ${tokens}`);

	for (const sanitize of sanitizers)
		sanitize(tokens);
};