import { processTranslateExecuteCases as processTranslateExecuteCasesGeneric } from
'../../../../helpers/parsing/processTranslateExecuteCases.js';
import { newTranslatePythonCodeToWebLogo } from
'../../../../../modules/parsing/other-languages/python/newTranslatePythonCodeToWebLogo.js';

export async function processTranslateExecuteCases(cases, logger) {
	processTranslateExecuteCasesGeneric(cases, newTranslatePythonCodeToWebLogo, logger);
};