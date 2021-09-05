import { applesoftExamples } from
'../../../../helpers/parsing/basic/applesoftExamples.js';
import { ArrayUtils } from
'../../../../../modules/ArrayUtils.js';
import { basilBasicExamples } from
'../../../../helpers/parsing/basic/basilBasicExamples.js';
import { bazzBasicExamples } from
'../../../../helpers/parsing/basic/bazzBasicExamples.js';
import { bbcBasicExamples } from
'../../../../helpers/parsing/basic/bbcBasicExamples.js';
import { commodoreBasicExamples } from
'../../../../helpers/parsing/basic/commodoreBasicExamples.js';
import { freeBasicExamples } from
'../../../../helpers/parsing/basic/freeBasicExamples.js';
import { isLikelyFreeBasic } from
'../../../../../modules/parsing/other-languages/basic/free-basic/isLikelyFreeBasic.js';
import { libertyBasicExamples } from
'../../../../helpers/parsing/basic/libertyBasicExamples.js';
import { pBasicExamples } from
'../../../../helpers/parsing/basic/pBasicExamples.js';
import { qbasicExamples } from
'../../../../helpers/parsing/basic/qbasicExamples.js';
import { sinclairBasicExamples } from
'../../../../helpers/parsing/basic/sinclairBasicExamples.js';
import { smallVisualBasicExamples } from
'../../../../helpers/parsing/basic/smallVisualBasicExamples.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';
import { trueBasicExamples } from
'../../../../helpers/parsing/basic/trueBasicExamples.js';

export function testIsLikelyFreeBasic(logger) {
	const cases = [];
	ArrayUtils.combine(applesoftExamples, basilBasicExamples,
		bazzBasicExamples, bbcBasicExamples,
		commodoreBasicExamples, libertyBasicExamples, pBasicExamples, qbasicExamples,
		sinclairBasicExamples, smallVisualBasicExamples, trueBasicExamples).
	forEach(function(code) {
		cases.push({
			'in': code,
			'out': false
		});
	});
	freeBasicExamples.forEach(function(content) {
		cases.push({
			'in': content,
			'out': true
		});
	});
	testInOutPairs(cases, isLikelyFreeBasic, logger);
};