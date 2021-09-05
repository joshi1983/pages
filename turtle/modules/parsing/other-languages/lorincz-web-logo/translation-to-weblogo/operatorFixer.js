import { migrationData } from
'../LorinczWebLogoCommands.js';
import { processOperatorToCommand } from
'../../../../components/code-editor/code-fixer/fixers/helpers/processOperatorToCommand.js';

export function operatorFixer(cachedParseTree, fixLogger) {
	processOperatorToCommand(cachedParseTree, fixLogger, migrationData);
};