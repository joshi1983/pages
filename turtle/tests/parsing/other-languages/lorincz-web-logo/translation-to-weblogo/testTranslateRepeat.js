import { translateLorinczWebLogoToWebLogo } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/translation-to-weblogo/translateLorinczWebLogoToWebLogo.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';

export function testTranslateRepeat(logger) {
	const cases = [
		{'in': 'rep 100 {}', 'out': 'repeat 100 [\n]'},
		{'in': 'repeat 2 { print i }', 'out': `repeat 2 [
	print repcount
]`},
		{'in': 'repeat 2 { print i repeat x 10 { print x } }', 'out': `repeat 2 [
	print repcount
	repeat 10 [
		print repcount
	]
]`
		},
		{'in': `repeat x 3 {
	repeat 10 {
		print x
	}	
}`, 'out': `for [ "x 1 3 ] [
	repeat 10 [
		print :x
	]
]`
		},
		{'in': `repeat x 3 {
	repeat y 10 {
		print x
		repeat z 20 {
			print z
		}
	}
}`, 'out': `for [ "x 1 3 ] [
	repeat 10 [
		print :x
		repeat 20 [
			print repcount
		]
	]
]`
		}
	];
	testInOutPairs(cases, translateLorinczWebLogoToWebLogo, logger);
};