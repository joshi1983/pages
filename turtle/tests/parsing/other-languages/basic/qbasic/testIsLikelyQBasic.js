import { ArrayUtils } from
'../../../../../modules/ArrayUtils.js';
import { basicFusionExamples } from
'../../../../helpers/parsing/basic/basicFusionExamples.js';
import { bazzBasicExamples } from
'../../../../helpers/parsing/basic/bazzBasicExamples.js';
import { bbcBasicExamples } from
'../../../../helpers/parsing/basic/bbcBasicExamples.js';
import { isLikelyQBasic } from
'../../../../../modules/parsing/other-languages/basic/qbasic/isLikelyQBasic.js';
import { libertyBasicExamples } from
'../../../../helpers/parsing/basic/libertyBasicExamples.js';
import { microAExamples } from
'../../../../helpers/parsing/basic/microAExamples.js';
import { pBasicExamples } from
'../../../../helpers/parsing/basic/pBasicExamples.js';
import { qbasicExamples } from
'../../../../helpers/parsing/basic/qbasicExamples.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';
import { smallVisualBasicExamples } from
'../../../../helpers/parsing/basic/smallVisualBasicExamples.js';
import { vbDotNetExamples } from
'../../../../helpers/parsing/basic/vbDotNetExamples.js';
import { webLogoExamplesContent } from
'../../../../helpers/parsing/webLogoExamplesContent.js';

const smallExamples = [
	'CIRCLE step(320, 100), 200',
	'pset step(0, 0)',
	'line step(0, 0), step(100, 0)'
];

export function testIsLikelyQBasic(logger) {
	const cases = ArrayUtils.combine(basicFusionExamples, bazzBasicExamples,
	bbcBasicExamples, libertyBasicExamples, microAExamples,
	pBasicExamples, smallVisualBasicExamples, webLogoExamplesContent,
	vbDotNetExamples).map(function(content) {
		return {
			'in': content,
			'out': false
		};
	});
	qbasicExamples.concat(smallExamples).forEach(function(content) {
		// Remove the first 'REM '-prefixed lines to test isLikelyBasic with more difficult content.
		content = content.replace(/^\n*(rem\s[^\n]*\n)*/i, '');

		cases.push({
			'in': content,
			'out': true
		});
	});
	testInOutPairs(cases, isLikelyQBasic, logger);
};