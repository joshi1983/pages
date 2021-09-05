import { ArrayUtils } from
'../../../../modules/ArrayUtils.js';
import { basic256Examples } from
'../../../helpers/parsing/basic/basic256Examples.js';
import { isLikelyLorinczWebLogo } from
'../../../../modules/parsing/other-languages/lorincz-web-logo/isLikelyLorinczWebLogo.js';
import { kturtleExamples } from
'../../../helpers/parsing/kturtleExamples.js';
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

const nonExamples = ArrayUtils.combine(basic256Examples, kturtleExamples, mlExamples,
phpExamples, processingExamples, rubyExamples);

export function testIsLikelyLorinczWebLogo(logger) {
	// all the examples in tests/data/logo-scripts/kturtle should be found to be likely.
	const cases = [
	];
	lorinczWebLogoExamples.forEach(function(code) {
		cases.push({'in': code, 'out': true});
	});
	nonExamples.forEach(function(code) {
		cases.push({'in': code, 'out': false});
	});
	testInOutPairs(cases, isLikelyLorinczWebLogo, logger);
};