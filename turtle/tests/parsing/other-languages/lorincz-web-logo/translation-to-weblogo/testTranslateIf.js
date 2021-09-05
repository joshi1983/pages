import { translateLorinczWebLogoToWebLogo } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/translation-to-weblogo/translateLorinczWebLogoToWebLogo.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';

export function testTranslateIf(logger) {
	const cases = [
		{'in': 'if 1<2 {}', 'out': 'if 1 < 2 [\n]'},
		{'in': `if x=1  {
        print 4
      } else {
        print 5
      }
`, 'out': `ifelse :x = 1 [
	print 4
] [
	print 5
]`}
	];
	testInOutPairs(cases, translateLorinczWebLogoToWebLogo, logger);
};