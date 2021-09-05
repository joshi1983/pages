import { testColorListFixer } from
'./testColorListFixer.js';
import { testTranslateBadCode } from
'./testTranslateBadCode.js';
import { testTranslateCommands } from
'./testTranslateCommands.js';
import { testTranslateExamples } from
'./testTranslateExamples.js';
import { testTranslateIf } from
'./testTranslateIf.js';
import { testTranslateOperators } from
'./testTranslateOperators.js';
import { testTranslateRepeat } from
'./testTranslateRepeat.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';

export function testTranslationToWebLogo(logger) {
	wrapAndCall([
		testColorListFixer,
		testTranslateBadCode,
		testTranslateCommands,
		testTranslateExamples,
		testTranslateIf,
		testTranslateOperators,
		testTranslateRepeat
	], logger);
};