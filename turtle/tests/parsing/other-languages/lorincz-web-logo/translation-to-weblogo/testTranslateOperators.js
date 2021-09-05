import { translateLorinczWebLogoToWebLogo } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/translation-to-weblogo/translateLorinczWebLogoToWebLogo.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';

export function testTranslateOperators(logger) {
	const cases = [
		{'in': 'x := 3', 'out': 'make "x 3'},
		{'in': 'print 2*3', 'out': 'print 2 * 3'},
		{'in': 'print 2+3', 'out': 'print 2 + 3'},
		{'in': 'print 2-3', 'out': 'print 2 - 3'},
		{'in': 'print x|y', 'out': 'print or :x :y'},
		{'in': 'print x&y', 'out': 'print and :x :y'}
	];
	testInOutPairs(cases, translateLorinczWebLogoToWebLogo, logger);
};