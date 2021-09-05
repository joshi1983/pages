import { Command } from
'../../../../../modules/parsing/Command.js';
import { colorListFixer, primaryNamesOfInterest } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/translation-to-weblogo/colorListFixer.js';
import { processTestCases } from
'../../../../components/code-editor/code-fixer/fixers/processTestCases.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';
await Command.asyncInit();

function testPrimaryNamesOfInterest(logger) {
	for (const name of primaryNamesOfInterest) {
		const info = Command.getCommandInfo(name);
		if (info === undefined)
			logger(`Unable to find command information for name ${name}`);
		else if (info.primaryName !== name)
			logger(`Found command information but not exactly the same name.  name ${name} !== ${info.primaryName}`);
	}
}

function testGeneral(logger) {
	const cases = [
		{'code': `setPenColor [1 2 3]`, 'logged': false},
		{'code': `setPenColor "red`, 'logged': false},
		{'code': `setPenColor 1 2 3`, 'to': 'setPenColor [1 2 3]', 'logged': true},
		{'code': `setPenColor :r :g :b`, 'to': 'setPenColor [:r :g :b]', 'logged': true},
	];
	processTestCases(cases, colorListFixer, logger);
}

export function testColorListFixer(logger) {
	wrapAndCall([
		testGeneral,
		testPrimaryNamesOfInterest
	], logger);	
};