import { translateLorinczWebLogoToWebLogo } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/translation-to-weblogo/translateLorinczWebLogoToWebLogo.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';

export function testTranslateCommands(logger) {
	const cases = [
		{'in': 'clear', 'out': 'clearScreen'},
		{'in': 'f 100', 'out': 'forward 100'},
		{'in': 'forward 100', 'out': 'forward 100'},
		{'in': 'l 100', 'out': 'left 100'},
		{'in': 'left 100', 'out': 'left 100'},
		{'in': 'r 100', 'out': 'right 100'},
		{'in': 'right 100', 'out': 'right 100'},
		{'in': 'rep 100 {}', 'out': 'repeat 100 [ ]'},
		{'in': 'pencolor 0 0 0', 'out': 'setPenColor [0 0 0]'},
		{'in': 'f 1; l 2;', 'out': 'forward 1 left 2'}
	];
	testInOutPairs(cases, translateLorinczWebLogoToWebLogo, logger);
};