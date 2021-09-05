import { testTranslateBadCode } from
'./testTranslateBadCode.js';
import { testTranslateCommands } from
'./testTranslateCommands.js';
import { testTranslateExamples } from
'./testTranslateExamples.js';
import { testTranslateOperators } from
'./testTranslateOperators.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';

export function testTranslationToWebLogo(logger) {
	wrapAndCall([
		testTranslateBadCode,
		testTranslateCommands,
		testTranslateExamples,
		testTranslateOperators
	], logger);
};