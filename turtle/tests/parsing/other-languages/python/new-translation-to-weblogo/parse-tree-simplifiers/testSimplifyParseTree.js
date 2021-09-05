import { processTestCases } from
'./processTestCases.js';
import { simplifyParseTree } from
'../../../../../../modules/parsing/other-languages/python/new-translation-to-weblogo/parse-tree-simplifiers/simplifyParseTree.js';

export function testSimplifyParseTree(logger) {
	const cases = [
		{'code': '', 'changed': false},
		{'code': `from math import degrees
print(degrees(0))`,
		'out': `import math
print(math.degrees(0))`},
		{'code': `turtle.forward(100)`,
		'out': `import turtle
turtle.forward(100)`},
		{'code': `forward(100)`,
		'out': `import turtle
turtle.forward(100)`}
	];
	processTestCases(cases, simplifyParseTree, logger, true);
};