import { ansiBasicExamples } from
'../../../../helpers/parsing/basic/ansiBasicExamples.js';
import { applesoftExamples } from
'../../../../helpers/parsing/basic/applesoftExamples.js';
import { ArrayUtils } from
'../../../../../modules/ArrayUtils.js';
import { bbcBasicExamples } from
'../../../../helpers/parsing/basic/bbcBasicExamples.js';
import { commodoreBasicExamples } from
'../../../../helpers/parsing/basic/commodoreBasicExamples.js';
import { isLikelyUltimateBasic } from
'../../../../../modules/parsing/other-languages/basic/ultimate-basic/isLikelyUltimateBasic.js';
import { kturtleExamples } from
'../../../../helpers/parsing/kturtleExamples.js';
import { microAExamples } from
'../../../../helpers/parsing/basic/microAExamples.js';
import { qbasicExamples } from
'../../../../helpers/parsing/basic/qbasicExamples.js';
import { sinclairBasicExamples } from
'../../../../helpers/parsing/basic/sinclairBasicExamples.js';
import { smallVisualBasicExamples } from
'../../../../helpers/parsing/basic/smallVisualBasicExamples.js';
import { tektronix405XExamples } from
'../../../../helpers/parsing/basic/tektronix405XExamples.js';
import { texasInstruments99_4aExamples } from
'../../../../helpers/parsing/basic/texasInstruments99_4aExamples.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';
import { trs80BasicExamples } from
'../../../../helpers/parsing/basic/trs80BasicExamples.js';
import { trueBasicExamples } from
'../../../../helpers/parsing/basic/trueBasicExamples.js';
import { ultimateBasicExamples } from
'../../../../helpers/parsing/basic/ultimateBasicExamples.js';

const nonExamples = ArrayUtils.combine(ansiBasicExamples,applesoftExamples,
bbcBasicExamples, commodoreBasicExamples, kturtleExamples, microAExamples,
qbasicExamples, sinclairBasicExamples, smallVisualBasicExamples, tektronix405XExamples,
texasInstruments99_4aExamples, trs80BasicExamples, trueBasicExamples);

export function testIsLikelyUltimateBasic(logger) {
	const cases = [
	];
	nonExamples.forEach(function(code) {
		cases.push({
			'in': code,
			'out': false
		});
	});
	ultimateBasicExamples.forEach(function(content) {
		cases.push({
			'in': content,
			'out': true
		});
	});
	testInOutPairs(cases, isLikelyUltimateBasic, logger);
};