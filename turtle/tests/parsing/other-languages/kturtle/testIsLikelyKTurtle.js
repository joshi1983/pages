import { ArrayUtils } from
'../../../../modules/ArrayUtils.js';
import { basic256Examples } from
'../../../helpers/parsing/basic/basic256Examples.js';
import { fetchJson } from
'../../../../modules/fetchJson.js';
import { isLikelyKTurtle } from
'../../../../modules/parsing/other-languages/kturtle/isLikelyKTurtle.js';
import { lorinczWebLogoExamples } from
'../../../helpers/parsing/lorinczWebLogoExamples.js';
import { mlExamples } from
'../../../helpers/parsing/ml/mlExamples.js';
import { phpExamples } from
'../../../helpers/parsing/phpExamples.js';
import { processingExamples } from
'../../../helpers/parsing/processingExamples.js';
import { rubyExamples } from
'../../../helpers/parsing/rubyExamples.js';
import { testInOutPairs } from
'../../../helpers/testInOutPairs.js';
import { ultimateBasicExamples } from
'../../../helpers/parsing/basic/ultimateBasicExamples.js';
import { ZippedExamples } from
'../../../../modules/file/file-load-example/ZippedExamples.js';
await ZippedExamples.asyncInit();
const examples = await fetchJson('json/scriptExamples.json');
const nonExamples = ArrayUtils.combine(basic256Examples, lorinczWebLogoExamples, mlExamples,
phpExamples, processingExamples, rubyExamples, ultimateBasicExamples);

export function testIsLikelyKTurtle(logger) {
	// all the examples in tests/data/logo-scripts/kturtle should be found to be likely.
	const cases = [
		{'in': '', 'out': false},
		{'in': 'right 90', 'out': false},// kturtle would use turnright.
		{'in': 'RIGHT 90', 'out': false},
		{'in': 'left 90', 'out': false},// kturtle would use turnleft.
		{'in': 'make "x 34', 'out': false},// kturtle would do something like $x = 34
		{'in': 'localmake "x 90', 'out': false},
		{'in': `animation.image 100 100 'https://i.giphy.com/media/ftAP63cOawNMdjc3Zo/giphy.webp' 0.4
print "hi`, 'out': false},
		{'in': '; this is a comment in most Logo interpreters', 'out': false},
		{'in': 'print $', 'out': false},
		{'in': 'print $x', 'out': true},
		{'in': 'print $X', 'out': true},
		{'in': 'print $_x', 'out': true},
		{'in': 'for $x = 1 to 10 {}', 'out': true},
		{'in': `# https://www.youtube.com/shorts/O1r2W3fNKtE
from turtle import*
import colorsys as cs`, 'out': false}
	];
	nonExamples.forEach(function(code) {
		cases.push({'in': code, 'out': false});
	});
	examples.forEach(function(exampleInfo) {
		const code = ZippedExamples.getContentForFilename(exampleInfo.filename);
		if (typeof code === 'string')
			cases.push({'in': code, 'out': false});
	});
	testInOutPairs(cases, isLikelyKTurtle, logger);
};