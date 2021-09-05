import { assertEquals } from
'../../../../helpers/assertEquals.js';
import { Command } from
'../../../../../modules/parsing/Command.js';
import { fetchText } from
'../../../../../modules/fetchText.js';
import { parse } from
'../../../../../modules/parsing/other-languages/python/parsing/parse.js';
import { prefixWrapper } from
'../../../../helpers/prefixWrapper.js';
import { returnFalseNames, returnTrueNames, shouldInitialHeadingBeSetTo90 } from
'../../../../../modules/parsing/other-languages/python/new-translation-to-weblogo/shouldInitialHeadingBeSetTo90.js';
import { testInOutPairs } from
'../../../../helpers/testInOutPairs.js';
import { tokenAndCommentsToPreliminaryWebLogoCode } from
'../../../../../modules/parsing/other-languages/python/new-translation-to-weblogo/tokenAndCommentsToPreliminaryWebLogoCode.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';

await Command.asyncInit();

function testGeneral(logger) {
	const cases = [
		{'in': '', 'out': false},
		{'in': 'circle 100', 'out': false},
		{'in': 'jumpTo [0 0]', 'out': false},
		{'in': 'setPos [0 0]', 'out': false},
		{'in': 'setPos [100 0]', 'out': false},
		{'in': 'setHeading 0', 'out': false},
		{'in': 'setHeading 0 forward 1', 'out': false},
		{'in': `to p
	forward 100
end

setHeading 0
forward 1`, 'out': false},
		{'in': `to p
	forward 100
end

forward 1
setHeading 0
forward 1`, 'out': true},
		{'in': `to p
	forward 100
end

p
setHeading 0
forward 1`, 'out': true},
		{'in': 'ellipse 40 100', 'out': true},
		{'in': 'forward 1 setHeading 0', 'out': true},
		{'in': 'forward 1', 'out': true},
		{'in': `
polyStart
pyCircle 100 90`,
		'out': true
		}
	];
	testInOutPairs(cases, shouldInitialHeadingBeSetTo90, logger);
}

function testNames(names, logger) {
	for (const name of names) {
		const info = Command.getCommandInfo(name);
		if (info === undefined)
			logger(`Unable to find Command information for name ${name}`);
		else if (info.primaryName !== name)
			logger(`Unable to match ${name} with primaryName ${info.primaryName}.  They must be exactly(case-sensitive) the same.`);
	}
}

function testMatchingCommandNames(logger) {
	testNames(returnTrueNames, prefixWrapper(`returnTrueNames`, logger));
	testNames(returnFalseNames, prefixWrapper(`returnFalseNames`, logger));
}

function testUsingExamples(logger) {
	const cases = [
		{'in': 'adidas-logo.py', 'out': true},
		{'in': 'android-logo.py', 'out': true},
		{'in': 'avengers-logo.py', 'out': true},
		{'in': 'bart-simpson-with-repeat.py', 'out': true},
		{'in': 'bitcoin.py', 'out': true},
		{'in': 'blue-covid-mask.py', 'out': true},
		{'in': 'house.py', 'out': true},
		{'in': 'python-logo.py', 'out': true},
		{'in': 'ugly-bicycle.py', 'out': true}
	];
	cases.forEach(async function(caseInfo, index) {
		const filename = caseInfo.in;
		const plogger = prefixWrapper(`index: ${index}, filename: ${filename}`, logger);
		const url = `tests/data/python/${filename}`;
		fetchText(url).then(function(code) {
			const parseResult = parse(code);
			const root = parseResult.root;
			const comments = parseResult.comments;
			const webLogoCode = tokenAndCommentsToPreliminaryWebLogoCode(root, comments);
			const result = shouldInitialHeadingBeSetTo90(webLogoCode);
			assertEquals(caseInfo.out, result, plogger);
		}, function(rejectionInfo) {
			console.error(rejectionInfo);
			plogger(`Failed to download Python example code from ${url}.  rejectionInfo=${rejectionInfo}`);
		});
	});
}

export function testShouldInitialHeadingBeSetTo90(logger) {
	wrapAndCall([
		testGeneral,
		testMatchingCommandNames,
		testUsingExamples
	], logger);
};